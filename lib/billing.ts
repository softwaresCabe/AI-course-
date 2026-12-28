import 'server-only';
import { ACCESS_STATUSES } from './entitlements';
import { createHash } from 'node:crypto';
import type Stripe from 'stripe';
import { q, q1, track, transaction } from './db';
import { randomCode, type User } from './auth';
import { brand, pricing, type PlanKey } from './brand';

// Stripe Billing. Create three recurring Prices in Stripe and put their IDs in env:
//   STRIPE_PRICE_PRO_MONTHLY   $29 / month
//   STRIPE_PRICE_PRO_ANNUAL    $199 / year
//   STRIPE_PRICE_TEAMS_ANNUAL  $204 / seat / year  (quantity = seats)
// Optional: STRIPE_COUPON_FOUNDING (e.g. $50 off once → $149 first year), STRIPE_AUTOMATIC_TAX=1

import { stripe, ensureCustomer } from './stripe';
import { rewardReferral } from './referrals';
export { stripe };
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

/** Subscription statuses that still bill the customer (or are about to). A second checkout on top of one would double-charge. */
const LIVE_STATUSES = [...ACCESS_STATUSES, 'unpaid', 'incomplete', 'paused'];

export interface BillingSummary {
  stripeSubscriptionId: string;
  plan: 'pro' | 'teams';
  interval: 'month' | 'year' | null;
  status: string;
  seats: number;
  amountCents: number | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

/** The user's current (or most recent) subscription, as mirrored from Stripe by the webhook. */
export async function billingSummary(userId: string): Promise<BillingSummary | null> {
  const row = await q1<{
    stripe_subscription_id: string;
    plan: 'pro' | 'teams';
    interval: 'month' | 'year' | null;
    status: string;
    seats: number;
    amount_cents: number | null;
    current_period_end: string | Date | null;
    cancel_at_period_end: boolean;
  }>(
    `SELECT * FROM subscriptions WHERE user_id = $1
     ORDER BY (status = ANY($2)) DESC, (status = ANY($3)) DESC, updated_at DESC LIMIT 1`,
    [userId, ACCESS_STATUSES, LIVE_STATUSES],
  );
  if (!row) return null;
  return {
    stripeSubscriptionId: row.stripe_subscription_id,
    plan: row.plan,
    interval: row.interval,
    status: row.status,
    seats: row.seats,
    amountCents: row.amount_cents,
    currentPeriodEnd: row.current_period_end ? new Date(row.current_period_end).toISOString() : null,
    cancelAtPeriodEnd: row.cancel_at_period_end,
  };
}

/**
 * Does this user already have a subscription that is billing? Checks our mirror first, then Stripe itself,
 * because the webhook can land a few seconds after checkout. Used to stop a second checkout (double billing).
 */
export async function hasLiveSubscription(user: User): Promise<boolean> {
  const local = await q1('SELECT 1 FROM subscriptions WHERE user_id = $1 AND status = ANY($2) LIMIT 1', [user.id, LIVE_STATUSES]);
  if (local) return true;
  if (!user.stripe_customer_id) return false;
  const subs = await stripe().subscriptions.list({ customer: user.stripe_customer_id, status: 'all', limit: 10 });
  return subs.data.some((s) => LIVE_STATUSES.includes(s.status));
}

export function createCheckout(user: User, plan: PlanKey, opts: { seats?: number; founding?: boolean; teamName?: string }) {
  return transaction(async () => {
    const current = await q1<User>('SELECT * FROM users WHERE id=$1 FOR UPDATE', [user.id]);
    if (!current) return null;
    return openCheckout(current, plan, opts);
  });
}

async function openCheckout(user: User, plan: PlanKey, opts: { seats?: number; founding?: boolean; teamName?: string } = {}) {
  const customer = await ensureCustomer(user);
  const seats = plan === 'teams_annual' ? Math.max(3, Math.min(500, Math.floor(opts.seats || 3))) : 1;
  const coupon = opts.founding && plan === 'pro_annual' ? process.env.STRIPE_COUPON_FOUNDING : undefined;
  const pending = await stripe().checkout.sessions.list({ customer, status: 'open', limit: 100 });
  if (pending.has_more) throw new Error('Too many pending checkouts');
  let reuse: string | undefined;
  const selection = [priceId(plan), seats, coupon || '', opts.teamName?.slice(0, 80) || ''];
  const key = createHash('sha256').update(JSON.stringify(selection)).digest('hex');
  for (const previous of pending.data) {
    if (previous.mode !== 'subscription' || previous.client_reference_id !== user.id) continue;
    if (!reuse && previous.metadata?.selection === key && previous.url) reuse = previous.url;
    else await stripe().checkout.sessions.expire(previous.id);
  }
  // A session may have completed while the customer was changing their selection.
  if (await hasLiveSubscription({ ...user, stripe_customer_id: customer })) return null;
  if (reuse) return reuse;
  // A required "I agree" box, which Stripe records with the purchase. Stripe rejects the session unless the
  // Terms URL is saved in its public business details, so this stays off until that is done (ops/runbooks/billing.md).
  const termsCheckbox = process.env.CHECKOUT_TERMS_CHECKBOX === '1';
  const session = await stripe().checkout.sessions.create({
    mode: 'subscription',
    customer,
    client_reference_id: user.id,
    line_items: [{ price: priceId(plan), quantity: seats }],
    ...(coupon ? { discounts: [{ coupon }] } : { allow_promotion_codes: true }),
    automatic_tax: process.env.STRIPE_AUTOMATIC_TAX === '1' ? { enabled: true } : undefined,
    customer_update: process.env.STRIPE_AUTOMATIC_TAX === '1' ? { address: 'auto' } : undefined,
    subscription_data: { metadata: { user_id: user.id, plan, team_name: opts.teamName?.slice(0, 80) || '', founding: coupon ? '1' : '' } },
    metadata: { selection: key, user_id: user.id, plan, founding: coupon ? '1' : '' },
    // Plain-language renewal terms right above the pay button (auto-renewal disclosure).
    custom_text: {
      submit: { message: renewalTerms(plan, !!coupon) },
      ...(termsCheckbox ? { terms_of_service_acceptance: { message: `I agree to the [Terms of Service](${brand.url}/legal/terms), and I understand that my plan renews automatically until I cancel.` } } : {}),
    },
    ...(termsCheckbox ? { consent_collection: { terms_of_service: 'required' as const } } : {}),
    success_url: `${brand.url}/dashboard?welcome=${plan.startsWith('teams') ? 'teams' : 'pro'}`,
    cancel_url: `${brand.url}/pricing?canceled=1`,
  }, { idempotencyKey: 'checkout-' + crypto.randomUUID() });
  await track('checkout_started', { plan, seats, founding: !!coupon }, user.id);
  return session.url!;
}

function renewalTerms(plan: PlanKey, founding: boolean) {
  const cancel = 'Cancel anytime from your Wrenstep dashboard. You keep access until the end of the period you paid for.';
  if (plan === 'pro_monthly') return `Renews automatically every month at $${pricing.pro.monthly} until you cancel. ${cancel}`;
  if (plan === 'pro_annual')
    return founding
      ? `Your first year is $${pricing.pro.founding}. After that it renews automatically every year at $${pricing.pro.annual} until you cancel. ${cancel}`
      : `Renews automatically every year at $${pricing.pro.annual} until you cancel. ${cancel}`;
  return `Renews automatically every year at $${pricing.teams.perSeatMonthly * 12} per seat until you cancel. ${cancel}`;
}

/**
 * Pull the customer's subscriptions straight from Stripe and mirror them. Used when someone comes back from the
 * portal, so the dashboard shows their change right away instead of waiting for the webhook.
 */
export async function refreshFromStripe(user: User) {
  if (!user.stripe_customer_id) return;
  const subs = await stripe().subscriptions.list({ customer: user.stripe_customer_id, status: 'all', limit: 10 });
  for (const s of subs.data) await syncSubscription(s);
}

/** Undo a scheduled cancel from our own dashboard (one click, no portal detour). */
export async function resumeSubscription(user: User) {
  const sub = await billingSummary(user.id);
  if (!sub || !sub.cancelAtPeriodEnd || !ACCESS_STATUSES.includes(sub.status)) return false;
  const current = await stripe().subscriptions.retrieve(sub.stripeSubscriptionId);
  const customerId = typeof current.customer === 'string' ? current.customer : current.customer.id;
  if (customerId !== user.stripe_customer_id) return false;
  const updated = await stripe().subscriptions.update(current.id, current.cancel_at ? { cancel_at: '' } : { cancel_at_period_end: false });
  await syncSubscription(updated);
  await track('subscription_resumed', { plan: sub.plan }, user.id);
  return true;
}

/** Pro and Teams use separate portal settings, so a team plan can't be switched into a one-person Pro plan. */
function portalConfiguration(plan: 'pro' | 'teams' | undefined) {
  return plan === 'teams' ? process.env.STRIPE_PORTAL_CONFIGURATION_TEAMS : process.env.STRIPE_PORTAL_CONFIGURATION;
}

/** The user's own Pro subscription that can be turned into a Teams plan (not already canceling, not a team). */
async function switchablePro(user: User) {
  const sub = await billingSummary(user.id);
  if (!sub || sub.plan !== 'pro' || !['active', 'trialing'].includes(sub.status) || sub.cancelAtPeriodEnd) return null;
  return sub;
}

const teamSeats = (n: unknown) => Math.max(pricing.teams.minSeats, Math.min(500, Math.floor(Number(n) || pricing.teams.minSeats)));

/** What switching Pro → Teams costs today: Teams for the seats, minus credit for unused Pro time. */
export async function previewSwitchToTeams(user: User, seats: number) {
  const sub = await switchablePro(user);
  if (!sub || !user.stripe_customer_id) return null;
  const current = await stripe().subscriptions.retrieve(sub.stripeSubscriptionId);
  const preview = await stripe().invoices.createPreview({
    customer: user.stripe_customer_id,
    subscription: current.id,
    subscription_details: {
      items: [{ id: current.items.data[0].id, price: priceId('teams_annual'), quantity: teamSeats(seats) }],
      proration_behavior: 'always_invoice',
    },
  });
  return { seats: teamSeats(seats), dueTodayCents: preview.amount_due, renewsYearlyCents: pricing.teams.perSeatMonthly * 12 * 100 * teamSeats(seats) };
}

/** Turn the user's Pro plan into a Teams plan in place (one subscription, prorated), so nobody is billed twice. */
export async function switchToTeams(user: User, seats: number, teamName: string) {
  const sub = await switchablePro(user);
  if (!sub) return false;
  const current = await stripe().subscriptions.retrieve(sub.stripeSubscriptionId);
  // Team name first (pending_if_incomplete updates can't carry metadata), so the webhook names the team right.
  await stripe().subscriptions.update(current.id, { metadata: { ...current.metadata, team_name: teamName.slice(0, 80) } });
  const updated = await stripe().subscriptions.update(current.id, {
    items: [{ id: current.items.data[0].id, price: priceId('teams_annual'), quantity: teamSeats(seats) }],
    proration_behavior: 'always_invoice',
    // If the card fails, nothing changes: the plan stays Pro.
    payment_behavior: 'pending_if_incomplete',
  });
  if (updated.pending_update) {
    // Payment declined (or needs extra bank approval): the plan stays Pro. Void the switch invoice so Stripe
    // never retries it later and surprises the customer with a charge they were told didn't happen.
    const inv = updated.latest_invoice;
    const invId = typeof inv === 'string' ? inv : inv?.id;
    if (invId) await stripe().invoices.voidInvoice(invId).catch((e) => console.error('[billing] void switch invoice failed', e));
    // Put the old team name back (Stripe merges metadata, so an empty string is what clears it).
    await stripe().subscriptions.update(current.id, { metadata: { team_name: current.metadata?.team_name ?? '' } }).catch(() => {});
    throw new Error('payment for the switch did not go through');
  }
  await syncSubscription(await stripe().subscriptions.retrieve(updated.id));
  await track('switched_to_teams', { seats: teamSeats(seats) }, user.id);
  return true;
}

export type PortalFlow = 'home' | 'cancel' | 'payment_method' | 'change_plan';

/**
 * A Stripe Customer Portal session. `flow` deep-links straight to one task, so "Cancel plan" on the dashboard
 * goes in one click to Stripe's cancel confirmation (no menus to hunt through, no retention offer).
 */
export async function createPortal(user: User, flow: PortalFlow = 'home') {
  if (!user.stripe_customer_id) throw new Error('no customer');
  const returnUrl = `${brand.url}/dashboard?billing=updated`;
  const sub = await billingSummary(user.id);
  const configuration = portalConfiguration(sub?.plan);
  const canAct = !!sub && ACCESS_STATUSES.includes(sub.status);
  let flowData: Stripe.BillingPortal.SessionCreateParams.FlowData | undefined;
  if (flow === 'payment_method') {
    flowData = { type: 'payment_method_update', after_completion: { type: 'redirect', redirect: { return_url: returnUrl } } };
  } else if (flow === 'cancel' && canAct && !sub.cancelAtPeriodEnd) {
    flowData = {
      type: 'subscription_cancel',
      subscription_cancel: { subscription: sub.stripeSubscriptionId },
      after_completion: { type: 'redirect', redirect: { return_url: returnUrl } },
    };
  } else if (flow === 'change_plan' && canAct) {
    flowData = { type: 'subscription_update', subscription_update: { subscription: sub.stripeSubscriptionId } };
  }
  const s = await stripe().billingPortal.sessions.create({
    customer: user.stripe_customer_id,
    return_url: `${brand.url}/dashboard`,
    ...(configuration ? { configuration } : {}),
    ...(flowData ? { flow_data: flowData } : {}),
  });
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
  // A scheduled cancel shows up as cancel_at_period_end, or as cancel_at in newer API versions and portal flows.
  const endsAt = sub.cancel_at ?? periodEnd;
  const periodEndIso = endsAt ? new Date(endsAt * 1000).toISOString() : null;
  const cancelScheduled = sub.cancel_at_period_end || sub.cancel_at != null;
  const seats = item.quantity ?? 1;
  const before = await q1<{ status: string }>('SELECT status FROM subscriptions WHERE stripe_subscription_id = $1', [sub.id]);
  await q(
    `INSERT INTO subscriptions (stripe_subscription_id, user_id, plan, interval, status, seats, amount_cents, current_period_end, cancel_at_period_end, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, now())
     ON CONFLICT (stripe_subscription_id) DO UPDATE SET status = EXCLUDED.status, seats = EXCLUDED.seats, amount_cents = EXCLUDED.amount_cents,
       current_period_end = EXCLUDED.current_period_end, cancel_at_period_end = EXCLUDED.cancel_at_period_end, plan = EXCLUDED.plan, interval = EXCLUDED.interval, updated_at = now()`,
    [sub.id, user.id, mapped.plan, mapped.interval, sub.status, seats, (item.price.unit_amount ?? 0) * seats, periodEndIso, cancelScheduled],
  );
  // A customer can have more than one subscription over time (cancel, then resubscribe). The user's plan follows
  // their best one, so a late event about an old, canceled subscription never takes away access they pay for.
  const best = await billingSummary(user.id);
  if (best) {
    await q('UPDATE users SET plan = $2, plan_status = $3, plan_interval = $4, plan_renews_at = $5 WHERE id = $1', [
      user.id,
      ACCESS_STATUSES.includes(best.status) ? best.plan : 'free',
      best.status,
      best.interval,
      best.currentPeriodEnd,
    ]);
  }
  if (sub.metadata?.founding === '1' && ['active', 'trialing'].includes(sub.status)) {
    await q('UPDATE users SET founding_at = now() WHERE id = $1 AND founding_at IS NULL', [user.id]);
  }
  if (mapped.plan !== 'teams') {
    // Safety net: if a team's subscription was ever switched to another plan, the team stops granting access.
    await q("UPDATE teams SET status = 'canceled' WHERE stripe_subscription_id = $1", [sub.id]);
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
  // First time this subscription becomes active. A checkout that needed 3-D Secure starts as "incomplete".
  if ((!before || before.status === 'incomplete') && sub.status === 'active') {
    await track('subscription_started', { plan: mapped.plan, interval: mapped.interval, seats }, user.id);
  }
  // Retry partial credits on webhook redelivery even if the subscription was mirrored.
  if (sub.status === 'active' && user.referred_by) await rewardReferral(user);
  if (before && before.status !== 'canceled' && sub.status === 'canceled') await track('subscription_canceled', { plan: mapped.plan }, user.id);
}
