import 'server-only';
import Stripe from 'stripe';
import { q, q1, track } from './db';
import { randomCode, type User } from './auth';
import { brand, type PlanKey } from './brand';

// Stripe Billing. Create three recurring Prices in Stripe and put their IDs in env:
//   STRIPE_PRICE_PRO_MONTHLY   $29 / month
//   STRIPE_PRICE_PRO_ANNUAL    $199 / year
//   STRIPE_PRICE_TEAMS_ANNUAL  $300 / seat / year  (quantity = seats)
// Optional: STRIPE_COUPON_FOUNDING (e.g. $50 off once → $149 first year), STRIPE_AUTOMATIC_TAX=1

let stripeClient: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY not set');
  if (!stripeClient) stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  return stripeClient;
}
export const billingConfigured = () => !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_PRICE_PRO_MONTHLY;

const priceEnv: Record<PlanKey, string> = {
  pro_monthly: 'STRIPE_PRICE_PRO_MONTHLY',
  pro_annual: 'STRIPE_PRICE_PRO_ANNUAL',
  teams_annual: 'STRIPE_PRICE_TEAMS_ANNUAL',
};
export function priceId(plan: PlanKey) {
  const id = process.env[priceEnv[plan]];
  if (!id) throw new Error(`${priceEnv[plan]} not set`);
  return id;
}
function planForPrice(price: string | undefined): { plan: 'pro' | 'teams'; interval: 'month' | 'year' } | null {
  if (!price) return null;
  if (price === process.env.STRIPE_PRICE_PRO_MONTHLY) return { plan: 'pro', interval: 'month' };
  if (price === process.env.STRIPE_PRICE_PRO_ANNUAL) return { plan: 'pro', interval: 'year' };
  if (price === process.env.STRIPE_PRICE_TEAMS_ANNUAL) return { plan: 'teams', interval: 'year' };
  return null;
}

async function ensureCustomer(user: User) {
  if (user.stripe_customer_id) return user.stripe_customer_id;
  const customer = await stripe().customers.create({ email: user.email, name: user.name ?? undefined, metadata: { user_id: user.id } });
  await q('UPDATE users SET stripe_customer_id = $2 WHERE id = $1', [user.id, customer.id]);
  return customer.id;
}

export async function createCheckout(user: User, plan: PlanKey, opts: { seats?: number; founding?: boolean; teamName?: string } = {}) {
  const customer = await ensureCustomer(user);
  const seats = plan === 'teams_annual' ? Math.max(3, Math.min(500, Math.floor(opts.seats || 3))) : 1;
  const coupon = opts.founding && plan === 'pro_annual' ? process.env.STRIPE_COUPON_FOUNDING : undefined;
  const session = await stripe().checkout.sessions.create({
    mode: 'subscription',
    customer,
    client_reference_id: user.id,
    line_items: [{ price: priceId(plan), quantity: seats }],
    ...(coupon ? { discounts: [{ coupon }] } : { allow_promotion_codes: true }),
    automatic_tax: process.env.STRIPE_AUTOMATIC_TAX === '1' ? { enabled: true } : undefined,
    customer_update: process.env.STRIPE_AUTOMATIC_TAX === '1' ? { address: 'auto' } : undefined,
    subscription_data: { metadata: { user_id: user.id, plan, team_name: opts.teamName?.slice(0, 80) || '', founding: coupon ? '1' : '' } },
    metadata: { user_id: user.id, plan, founding: coupon ? '1' : '' },
    success_url: `${brand.url}/dashboard?welcome=${plan.startsWith('teams') ? 'teams' : 'pro'}`,
    cancel_url: `${brand.url}/pricing?canceled=1`,
  });
  await track('checkout_started', { plan, seats, founding: !!coupon }, user.id);
  return session.url!;
}

export async function createPortal(user: User) {
  if (!user.stripe_customer_id) throw new Error('no customer');
  const s = await stripe().billingPortal.sessions.create({ customer: user.stripe_customer_id, return_url: `${brand.url}/dashboard` });
  return s.url;
}

/** Mirror a Stripe subscription into our tables. Idempotent. */
export async function syncSubscription(sub: Stripe.Subscription) {
  const item = sub.items.data[0];
  const mapped = planForPrice(item?.price?.id);
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
  let user = await q1<User>('SELECT * FROM users WHERE stripe_customer_id = $1', [customerId]);
  if (!user && sub.metadata?.user_id) user = await q1<User>('SELECT * FROM users WHERE id = $1', [sub.metadata.user_id]);
  if (!user || !mapped) {
    console.warn('[billing] unmatched subscription', sub.id, customerId, item?.price?.id);
    return;
  }
  // current_period_end lives on the subscription item in recent API versions.
  const periodEnd = (item as unknown as { current_period_end?: number }).current_period_end ?? (sub as unknown as { current_period_end?: number }).current_period_end;
  const periodEndIso = periodEnd ? new Date(periodEnd * 1000).toISOString() : null;
  const seats = item.quantity ?? 1;
  const before = await q1<{ status: string }>('SELECT status FROM subscriptions WHERE stripe_subscription_id = $1', [sub.id]);
  await q(
    `INSERT INTO subscriptions (stripe_subscription_id, user_id, plan, interval, status, seats, amount_cents, current_period_end, cancel_at_period_end, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, now())
     ON CONFLICT (stripe_subscription_id) DO UPDATE SET status = EXCLUDED.status, seats = EXCLUDED.seats, amount_cents = EXCLUDED.amount_cents,
       current_period_end = EXCLUDED.current_period_end, cancel_at_period_end = EXCLUDED.cancel_at_period_end, plan = EXCLUDED.plan, interval = EXCLUDED.interval, updated_at = now()`,
    [sub.id, user.id, mapped.plan, mapped.interval, sub.status, seats, (item.price.unit_amount ?? 0) * seats, periodEndIso, sub.cancel_at_period_end],
  );
  await q('UPDATE users SET plan = $2, plan_status = $3, plan_interval = $4, plan_renews_at = $5 WHERE id = $1', [
    user.id,
    ['canceled', 'incomplete_expired', 'unpaid'].includes(sub.status) ? 'free' : mapped.plan,
    sub.status,
    mapped.interval,
    periodEndIso,
  ]);
  if (sub.metadata?.founding === '1' && ['active', 'trialing'].includes(sub.status)) {
    await q('UPDATE users SET founding_at = now() WHERE id = $1 AND founding_at IS NULL', [user.id]);
  }
  if (mapped.plan === 'teams') {
    const team = await q1<{ id: string }>('SELECT id FROM teams WHERE stripe_subscription_id = $1', [sub.id]);
    if (team) await q('UPDATE teams SET seats = $2, status = $3 WHERE id = $1', [team.id, seats, sub.status]);
    else {
      const created = await q1<{ id: string }>(
        'INSERT INTO teams (name, owner_user_id, seats, invite_code, stripe_subscription_id, status) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
        [sub.metadata?.team_name || `${user.email.split('@')[1] ?? 'My'} team`, user.id, seats, randomCode(10), sub.id, sub.status],
      );
      await q('UPDATE users SET team_id = $2 WHERE id = $1', [user.id, created!.id]);
    }
  }
  if (!before && sub.status === 'active') {
    await track('subscription_started', { plan: mapped.plan, interval: mapped.interval, seats }, user.id);
    await rewardReferral(user).catch((e) => console.error('[billing] referral reward failed', e));
  }
  if (before && before.status !== 'canceled' && sub.status === 'canceled') await track('subscription_canceled', { plan: mapped.plan }, user.id);
}

/** "Give a month, get a month": a one-month credit for both people when a referred user first subscribes. */
async function rewardReferral(user: User) {
  if (!user.referred_by) return;
  const already = await q1('SELECT 1 FROM events WHERE name = $1 AND user_id = $2', ['referral_rewarded', user.id]);
  if (already) return;
  const referrer = await q1<User>('SELECT * FROM users WHERE referral_code = $1 AND id <> $2', [String(user.referred_by), user.id]);
  if (!referrer) return;
  // Cap: 12 referral credits per referrer per rolling year (see marketing/launch-plan.md).
  const given = await q1<{ n: number }>(
    "SELECT count(*)::int AS n FROM events WHERE name = 'referral_rewarded' AND props->>'referrer' = $1 AND created_at > now() - interval '365 days'",
    [referrer.id],
  );
  if ((given?.n ?? 0) >= 12) return;
  const credit = { amount: -29_00, currency: 'usd', description: 'Referral reward: one free month' };
  await stripe().customers.createBalanceTransaction(await ensureCustomer(user), credit);
  await stripe().customers.createBalanceTransaction(await ensureCustomer(referrer), credit);
  await track('referral_rewarded', { referrer: referrer.id }, user.id);
}
