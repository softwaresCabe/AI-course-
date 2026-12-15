import 'server-only';
import crypto from 'node:crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { q, q1, track } from './db';
import { brand } from './brand';

export const SESSION_COOKIE = 'ss_session';
const SESSION_DAYS = 30;

export interface User {
  id: string;
  email: string;
  name: string | null;
  plan: 'free' | 'pro' | 'teams';
  plan_status: string | null;
  plan_interval: string | null;
  plan_renews_at: string | null;
  stripe_customer_id: string | null;
  team_id: string | null;
  referral_code: string | null;
  created_at: string;
  [k: string]: unknown;
}

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s && process.env.NODE_ENV === 'production') throw new Error('SESSION_SECRET must be set in production');
  return s || 'dev-only-insecure-secret';
}
const hmac = (v: string) => crypto.createHmac('sha256', secret()).update(v).digest('base64url');
const sha256 = (v: string) => crypto.createHash('sha256').update(v).digest('hex');

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function code(n: number) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(n);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}
export const randomCode = code;

/** Create a one-time magic sign-in link (valid 30 minutes). */
/**
 * A same-site path to send someone to after sign-in, or /dashboard. Blocks open redirects:
 * absolute URLs, protocol-relative "//host", and "/\\host" (browsers treat a backslash like a slash).
 */
export function safeNextPath(nextPath: string | null | undefined): string {
  const p = String(nextPath || '');
  return p.startsWith('/') && !p.startsWith('//') && !/[\\\u0000-\u001f]/.test(p) ? p : '/dashboard';
}

export async function createLoginLink(email: string, nextPath = '/dashboard') {
  const token = crypto.randomBytes(32).toString('base64url');
  const safeNext = safeNextPath(nextPath);
  await q("INSERT INTO login_tokens (token_hash, email, next_path, expires_at) VALUES ($1, $2, $3, now() + interval '30 minutes')", [
    sha256(token),
    normalizeEmail(email),
    safeNext,
  ]);
  return `${brand.url}/auth/verify?token=${token}`;
}

/** Consume a magic-link token; creates the user on first sign-in. */
export async function consumeLoginToken(token: string, extras: { ref?: string | null; utm?: unknown } = {}) {
  const row = await q1<{ email: string; next_path: string }>(
    'UPDATE login_tokens SET used_at = now() WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() RETURNING email, next_path',
    [sha256(token)],
  );
  if (!row) return null;
  let user = await q1<User>('SELECT * FROM users WHERE email = $1', [row.email]);
  let isNew = false;
  if (!user) {
    isNew = true;
    user = await q1<User>(
      'INSERT INTO users (email, referral_code, referred_by, utm) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email RETURNING *',
      [row.email, code(8), extras.ref || null, extras.utm ? JSON.stringify(extras.utm) : null],
    );
    await track('signup', { ref: extras.ref || null, utm: extras.utm || null }, user!.id);
  }
  await q('UPDATE users SET last_seen_at = now() WHERE id = $1', [user!.id]);
  return { user: user!, next: row.next_path || '/dashboard', isNew };
}

export function sessionValue(userId: string) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const payload = `${userId}.${exp}`;
  return `${payload}.${hmac(payload)}`;
}
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_DAYS * 86400,
};

function verifySession(value: string | undefined): string | null {
  if (!value) return null;
  const [id, exp, sig] = value.split('.');
  if (!id || !exp || !sig) return null;
  const expected = hmac(`${id}.${exp}`);
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  if (Number(exp) < Date.now() / 1000) return null;
  return id;
}

/** The signed-in user for this request, or null. Cached per request. */
export const getUser = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  const id = verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!id) return null;
  try {
    return (await q1<User>('SELECT * FROM users WHERE id = $1', [id])) ?? null;
  } catch (e) {
    console.error('[auth] user lookup failed', e);
    return null;
  }
});

const ACTIVE = new Set(['active', 'trialing', 'past_due']);

/** Does this user have paid access (Pro, or a seat on an active team)? */
export const hasPro = cache(async (user: User | null): Promise<boolean> => {
  if (!user) return false;
  if (user.plan === 'pro' && ACTIVE.has(user.plan_status || '')) return true;
  if (user.team_id) {
    const team = await q1<{ status: string }>('SELECT status FROM teams WHERE id = $1', [user.team_id]);
    if (team && ACTIVE.has(team.status)) return true;
  }
  if (user.plan === 'teams' && ACTIVE.has(user.plan_status || '')) return true;
  return false;
});

export function isAdmin(user: User | null) {
  if (!user) return false;
  const admins = (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return admins.includes(user.email);
}
