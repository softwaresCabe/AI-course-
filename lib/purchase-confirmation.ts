import 'server-only';
import { q, q1 } from './db';
import { brand, pricing } from './brand';
import { purchaseEmail, sendEmail } from './email';

const usd = (cents: number) => '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: cents % 100 ? 2 : 0 });
// UTC, the same calendar date the dashboard and Stripe show.
const date = (value: string | Date) => new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

interface Purchase {
  plan: 'pro' | 'teams';
  interval: 'month' | 'year';
  seats: number;
  amount_cents: number;
  current_period_end: string | Date | null;
  confirmed_plan: string | null;
  email: string;
  [k: string]: unknown;
}

/**
 * Email the buyer their renewal terms and how to cancel, once when a plan starts and again if they move to a
 * different plan. California's auto-renewal law expects customers to get this in a form they can keep.
 * Throws if the email fails, so the webhook returns an error and Stripe delivers the event again.
 */
export async function confirmPurchase(subscriptionId: string, founding: boolean) {
  const row = await q1<Purchase>(
    `SELECT s.plan, s.interval, s.seats, s.amount_cents, s.current_period_end, s.confirmed_plan, u.email
     FROM subscriptions s JOIN users u ON u.id = s.user_id
     WHERE s.stripe_subscription_id = $1 AND s.status IN ('active', 'trialing') AND NOT s.cancel_at_period_end`,
    [subscriptionId],
  );
  if (!row?.current_period_end) return;
  const key = `${row.plan}:${row.interval}`;
  if (row.confirmed_plan === key) return;

  const isFirst = !row.confirmed_plan;
  const renews = date(row.current_period_end);
  const price = `${usd(row.amount_cents)} per ${row.interval}`;
  const mail = purchaseEmail(row.email, {
    isFirst,
    plan: row.plan === 'teams' ? `Teams, ${row.seats} seats` : `Pro ${row.interval === 'month' ? 'monthly' : 'annual'}`,
    renewal:
      isFirst && founding && key === 'pro:year'
        ? `Your first year is $${pricing.pro.founding}. On ${renews} your plan renews automatically at ${price}, plus any tax, and every year after that until you cancel.`
        : `Your plan renews automatically on ${renews} at ${price}, plus any tax, and every ${row.interval} after that until you cancel.`,
    guarantee: isFirst ? `If it isn’t right for you, email ${brand.supportEmail} within ${pricing.guaranteeDays} days of your first payment for a full refund.` : null,
  });
  // Send first, then record it. If two webhook events race, the email provider drops the identical second email.
  const sent = await sendEmail(mail);
  if (!sent.ok) throw new Error('Purchase confirmation email failed');
  await q('UPDATE subscriptions SET confirmed_plan = $2 WHERE stripe_subscription_id = $1', [subscriptionId, key]);
}
