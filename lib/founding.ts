import 'server-only';
import { q1 } from './db';
import { pricing } from './brand';

// Founding Member offer (owner decision 2026-12-14, ops/decisions.md):
// $149 for the first year of Pro Annual, for the first 1,000 members or 90 days after launch,
// whichever comes first. The counter is real: it counts users whose founding checkout completed.
//
// Switched on with NEXT_PUBLIC_FOUNDING_OFFER=1 and FOUNDING_START=<ISO date of launch>.
export const FOUNDING_LIMIT = 1000;
export const FOUNDING_DAYS = 90;

export interface FoundingStatus {
  enabled: boolean; // switched on in config
  started: boolean;
  active: boolean; // can be claimed right now
  claimed: number;
  spotsLeft: number;
  limit: number;
  price: number;
  startsAt: string | null;
  endsAt: string | null;
  reason: 'not_configured' | 'not_started' | 'sold_out' | 'expired' | 'active';
}

function startDate(): Date | null {
  const raw = process.env.FOUNDING_START;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function foundingStatus(now = new Date()): Promise<FoundingStatus> {
  const enabled = process.env.NEXT_PUBLIC_FOUNDING_OFFER === '1';
  const start = startDate();
  const end = start ? new Date(start.getTime() + FOUNDING_DAYS * 86_400_000) : null;
  const row = await q1<{ n: number }>('SELECT count(*)::int AS n FROM users WHERE founding_at IS NOT NULL');
  const claimed = row?.n ?? 0;
  const spotsLeft = Math.max(0, FOUNDING_LIMIT - claimed);
  const base = { enabled, claimed, spotsLeft, limit: FOUNDING_LIMIT, price: pricing.pro.founding, startsAt: start?.toISOString() ?? null, endsAt: end?.toISOString() ?? null };
  if (!enabled || !start) return { ...base, started: false, active: false, reason: 'not_configured' };
  if (now < start) return { ...base, started: false, active: false, reason: 'not_started' };
  if (end && now >= end) return { ...base, started: true, active: false, reason: 'expired' };
  if (spotsLeft === 0) return { ...base, started: true, active: false, reason: 'sold_out' };
  return { ...base, started: true, active: true, reason: 'active' };
}
