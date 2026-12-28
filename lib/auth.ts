import 'server-only';
import { grantsAccess } from './entitlements';
import crypto from 'node:crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { q, q1, track, transaction } from './db';
import { brand } from './brand';
import type { Attribution } from './attribution';

export const SESSION_COOKIE = 'ss_session';
const SESSION_DAYS = 30;

export interface User {
  id: string;
  session_version: number;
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

/**
 * A same-site path to send someone to after sign-in, or /dashboard. Blocks open redirects:
 * absolute URLs, protocol-relative "//host", and "/\\host" (browsers treat a backslash like a slash).
 */
export function safeNextPath(nextPath: string | null | undefined): string {
  const p = String(nextPath || '');
  const unsafe = p.includes('\\') || Array.from(p).some(char => char.charCodeAt(0) < 32);
  return p.startsWith('/') && !p.startsWith('//') && !unsafe ? p : '/dashboard';
}

/** Create a one-time magic sign-in link (valid 30 minutes). */
export async function createLoginLink(email: string, nextPath = '/dashboard', source?: string | null, from?: Attribution) {
  const token = crypto.randomBytes(32).toString('base64url');
  const safeNext = safeNextPath(nextPath);
  const digest = source ? hmac(source) : null;
  return transaction(async () => {
    // Serialize the short count-and-insert only, never the email provider call.
    await q('SELECT id FROM login_gate WHERE id=1 FOR UPDATE');
    const recent = await q1<{recipient:number; source:number; total:number}>(`
      SELECT count(*) FILTER (WHERE email=$1)::int AS recipient,
             count(*) FILTER (WHERE source_digest=$2)::int AS source, count(*)::int AS total
      FROM login_tokens WHERE expires_at > now()+interval '20 minutes'`, [email, digest]);
    if (!recent || recent.recipient >= 3 || recent.source >= 30 || recent.total >= 1000) return null;
    await q(`INSERT INTO login_tokens(token_hash,email,next_path,expires_at,source_digest,referred_by,utm)
      VALUES ($1,$2,$3,now()+interval '30 minutes',$4,$5,$6)`, [sha256(token), email, safeNext, digest, from?.ref ?? null, from?.utm ? JSON.stringify(from.utm) : null]);
    return `${brand.url}/auth/verify?token=${token}`;
  });
}

/**
 * Consume a magic-link token; creates the user on first sign-in. The signup source saved with the
 * token wins; `opened` (cookies of the browser that opened the email) is only a fallback.
 */
export async function consumeLoginToken(token: string, opened?: Attribution) {
  const row = await q1<{ email: string; next_path: string; referred_by: string | null; utm: Record<string, string> | null }>(
    'UPDATE login_tokens SET used_at = now() WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() RETURNING email, next_path, referred_by, utm',
    [sha256(token)],
  );
  if (!row) return null;
  const ref = row.referred_by ?? opened?.ref ?? null;
  const utm = row.utm ?? opened?.utm ?? null;
  let user = await q1<User>('SELECT * FROM users WHERE email = $1', [row.email]);
  let isNew = false;
  if (!user) {
    isNew = true;
    user = await q1<User>(
      'INSERT INTO users (email, referral_code, referred_by, utm) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email RETURNING *',
      [row.email, code(8), ref, utm ? JSON.stringify(utm) : null],
    );
    await track('signup', { ref, utm }, user!.id);
  }
  await q('UPDATE users SET last_seen_at = now() WHERE id = $1', [user!.id]);
  return { user: user!, next: row.next_path || '/dashboard', isNew };
}

export function sessionValue(userId: string, version: number) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const payload = `${userId}.${exp}.${version}.${crypto.randomBytes(16).toString('hex')}`;
  return `${payload}.${hmac(payload)}`;
}
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: SESSION_DAYS * 86400,
};

function verifySession(value: string | undefined) {
  if (!value) return null;
  const parts = value.split('.');
  const sig = parts.pop();
  const [id, exp, version = '0'] = parts;
  // Older sessions have no version or nonce. They expire normally or on global logout.
  if (![2, 4].includes(parts.length) || !sig || !/^[A-Za-z0-9_-]{43}$/.test(sig)) return null;
  const expected = hmac(parts.join('.'));
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  if (Number(exp) <= Date.now() / 1000) return null;
  return { id, exp, version, digest: sha256(value) };
}

export async function revokeSession(everywhere: boolean) {
  const session = verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return;
  if (everywhere && await getUser()) {
    await q('UPDATE users SET session_version=session_version+1 WHERE id=$1 AND session_version=$2', [session.id, session.version]);
  } else {
    await q('INSERT INTO revoked_sessions VALUES ($1,to_timestamp($2)) ON CONFLICT DO NOTHING', [session.digest, session.exp]);
  }
  await q('DELETE FROM revoked_sessions WHERE expires_at <= now()');
}

/** The signed-in user for this request, or null. Cached per request. */
export const getUser = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  const session = verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  try {
    return (await q1<User>(`SELECT * FROM users WHERE id=$1 AND session_version=$2
      AND NOT EXISTS (SELECT 1 FROM revoked_sessions WHERE digest=$3)`, [session.id, session.version, session.digest])) ?? null;
  } catch (e) {
    console.error('[auth] user lookup failed', e);
    return null;
  }
});

/** Does this user have paid access (Pro, or a seat on an active team)? */
export const hasPro = cache(async (user: User | null): Promise<boolean> => {
  if (!user) return false;
  if (user.plan === 'pro' && grantsAccess(user.plan_status)) return true;
  if (user.team_id) {
    const team = await q1<{ status: string }>('SELECT status FROM teams WHERE id = $1', [user.team_id]);
    if (team && grantsAccess(team.status)) return true;
  }
  if (user.plan === 'teams' && grantsAccess(user.plan_status)) return true;
  return false;
});

export function isAdmin(user: User | null) {
  if (!user) return false;
  const admins = (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return admins.includes(user.email);
}
