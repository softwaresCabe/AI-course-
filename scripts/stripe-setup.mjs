#!/usr/bin/env node
// One-time Stripe setup for Wrenstep. Safe to re-run: it finds what already exists by lookup key / id.
//
// Creates (in whichever Stripe mode the key belongs to):
//   - Products "Wrenstep Pro" and "Wrenstep Teams (per seat)", and three recurring prices from lib/brand.ts
//   - The Founding Member coupon ($pro.annual - $pro.founding off, first year only)
//   - A Customer Portal configuration with no dark patterns: cancel at period end in one step (no retention
//     offer, no required survey), switch monthly <-> yearly, team seat changes, card updates, invoices
//   - Optional: the production webhook endpoint (--webhook-url https://wrenstep.com/api/stripe/webhook)
//
// Usage (on a machine with the key in .env.local; the key is never printed):
//   node --env-file=.env.local scripts/stripe-setup.mjs              # test mode key (sk_test_ / rk_test_)
//   node --env-file=.env.local scripts/stripe-setup.mjs --live       # required for a live key
//   ... --webhook-url https://wrenstep.com/api/stripe/webhook         # also create the webhook endpoint
// It prints the env lines to add to .env.local (or the host's env). Secrets in that output: only the
// webhook signing secret, and only when it creates a new endpoint.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Stripe from 'stripe';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const key = process.env.STRIPE_SECRET_KEY;
if (!key) {
  console.error('STRIPE_SECRET_KEY is not set. Run with: node --env-file=.env.local scripts/stripe-setup.mjs');
  process.exit(1);
}
const live = /^(sk|rk)_live_/.test(key);
if (live && !flag('--live')) {
  console.error('This is a LIVE key. Re-run with --live if you really mean to set up live mode.');
  process.exit(1);
}

// Prices come from the single source of truth, lib/brand.ts.
const brandSrc = fs.readFileSync(path.join(root, 'lib/brand.ts'), 'utf8');
const num = (re) => {
  const m = brandSrc.match(re);
  if (!m) throw new Error(`could not read ${re} from lib/brand.ts`);
  return Number(m[1]);
};
const P = {
  monthly: num(/monthly:\s*(\d+)/),
  annual: num(/annual:\s*(\d+)/),
  founding: num(/founding:\s*(\d+)/),
  seatMonthly: num(/perSeatMonthly:\s*(\d+)/),
  minSeats: num(/minSeats:\s*(\d+)/),
};
const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://wrenstep.com').replace(/\/$/, '');

const stripe = new Stripe(key);
const log = (...a) => console.log(...a);

async function product(lookup, name, description) {
  // list, not search: search results lag a minute behind, so a quick re-run would create duplicates.
  for await (const p of stripe.products.list({ active: true, limit: 100 })) {
    if (p.metadata?.wrenstep_key !== lookup) continue;
    if (p.name !== name || p.description !== description) return stripe.products.update(p.id, { name, description });
    return p;
  }
  log(`  + product ${name}`);
  return stripe.products.create({ name, description, metadata: { wrenstep_key: lookup } });
}

async function price(lookup, productId, unitAmount, interval) {
  const found = await stripe.prices.list({ lookup_keys: [lookup], active: true, limit: 1 });
  const p = found.data[0];
  if (p && p.unit_amount === unitAmount && p.recurring?.interval === interval && p.product === productId) return p;
  if (p) log(`  ! ${lookup} exists with a different amount or product; creating a new price and moving the lookup key`);
  log(`  + price ${lookup} $${unitAmount / 100}/${interval}`);
  return stripe.prices.create({
    product: productId,
    currency: 'usd',
    unit_amount: unitAmount,
    recurring: { interval },
    lookup_key: lookup,
    transfer_lookup_key: true,
    tax_behavior: 'exclusive',
  });
}

async function coupon() {
  const id = `wrenstep_founding_${P.founding}`;
  try {
    return await stripe.coupons.retrieve(id);
  } catch {
    log(`  + coupon ${id} ($${P.annual - P.founding} off the first year)`);
    return stripe.coupons.create({ id, name: 'Founding Member (first year)', amount_off: (P.annual - P.founding) * 100, currency: 'usd', duration: 'once' });
  }
}

// Two portal configurations: Pro customers can switch monthly <-> yearly, team admins can change seats.
// Keeping them apart stops anyone turning a team plan into a one-person Pro plan while the team keeps access.
async function portal(key, product) {
  const features = {
    customer_update: { enabled: true, allowed_updates: ['email', 'name', 'address', 'tax_id'] },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    // Cancel ends access at the end of the paid period. No retention coupon, no required reason survey.
    // (cancellation_reason is left out on purpose: that keeps the reason survey off.)
    subscription_cancel: { enabled: true, mode: 'at_period_end', proration_behavior: 'none' },
    subscription_pause: { enabled: false },
    subscription_update: {
      enabled: true,
      default_allowed_updates: ['price', 'quantity'],
      proration_behavior: 'always_invoice',
      // Moving from yearly to monthly (or fewer seats) waits until the paid period ends, so no one loses paid time.
      schedule_at_period_end: { conditions: [{ type: 'decreasing_item_amount' }, { type: 'shortening_interval' }] },
      products: [product],
    },
  };
  const business_profile = {
    headline: 'Wrenstep: manage your plan, card and invoices',
    privacy_policy_url: `${site}/legal/privacy`,
    terms_of_service_url: `${site}/legal/terms`,
  };
  const existing = (await stripe.billingPortal.configurations.list({ limit: 100 })).data.find((c) => c.metadata?.wrenstep_key === key);
  if (existing) {
    log(`  ~ updating portal configuration ${key}`);
    return stripe.billingPortal.configurations.update(existing.id, { features, business_profile, default_return_url: `${site}/dashboard` });
  }
  log(`  + portal configuration ${key}`);
  return stripe.billingPortal.configurations.create({ features, business_profile, default_return_url: `${site}/dashboard`, metadata: { wrenstep_key: key } });
}

const WEBHOOK_EVENTS = [
  'checkout.session.completed',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.paused',
  'customer.subscription.resumed',
  'invoice.payment_failed',
];

async function webhook(url) {
  const existing = (await stripe.webhookEndpoints.list({ limit: 100 })).data.find((w) => w.url === url);
  if (existing) {
    await stripe.webhookEndpoints.update(existing.id, { enabled_events: WEBHOOK_EVENTS });
    log(`  ~ webhook endpoint exists (${existing.id}); events updated. Its signing secret is in the Stripe Dashboard.`);
    return null;
  }
  log(`  + webhook endpoint ${url}`);
  const w = await stripe.webhookEndpoints.create({ url, enabled_events: WEBHOOK_EVENTS, description: 'Wrenstep app' });
  return w.secret;
}

log(`Stripe setup (${live ? 'LIVE' : 'test'} mode), prices from lib/brand.ts: Pro $${P.monthly}/mo, $${P.annual}/yr, Founding $${P.founding} first year, Teams $${P.seatMonthly}/seat/mo billed yearly`);
const pro = await product('pro', 'Wrenstep Pro', 'Every course, certificate and the AI tutor.');
// "per seat" is in the name because the portal's change-plan screen shows only the name and the unit price.
const teams = await product('teams', 'Wrenstep Teams (per seat)', 'Pro for every seat, plus the team dashboard. Billed yearly per seat.');
const prices = {
  monthly: await price('wrenstep_pro_monthly', pro.id, P.monthly * 100, 'month'),
  annual: await price('wrenstep_pro_annual', pro.id, P.annual * 100, 'year'),
  teams: await price('wrenstep_teams_annual', teams.id, P.seatMonthly * 12 * 100, 'year'),
};
const c = await coupon();
const conf = await portal('portal_v1', { product: pro.id, prices: [prices.monthly.id, prices.annual.id], adjustable_quantity: { enabled: false } });
const confTeams = await portal('portal_teams_v1', {
  product: teams.id,
  prices: [prices.teams.id],
  adjustable_quantity: { enabled: true, minimum: P.minSeats, maximum: 500 },
});
const whUrl = opt('--webhook-url');
const whSecret = whUrl ? await webhook(whUrl) : null;

log('\nAdd these to .env.local (or the host env):\n');
log(`STRIPE_PRICE_PRO_MONTHLY=${prices.monthly.id}`);
log(`STRIPE_PRICE_PRO_ANNUAL=${prices.annual.id}`);
log(`STRIPE_PRICE_TEAMS_ANNUAL=${prices.teams.id}`);
log(`STRIPE_COUPON_FOUNDING=${c.id}`);
log(`STRIPE_PORTAL_CONFIGURATION=${conf.id}`);
log(`STRIPE_PORTAL_CONFIGURATION_TEAMS=${confTeams.id}`);
if (whSecret) log(`STRIPE_WEBHOOK_SECRET=${whSecret}`);
