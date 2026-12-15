#!/usr/bin/env node
// Billing end-to-end test against a real Stripe TEST-mode account. Never runs with a live key.
//
// What it checks, through the app's real webhook (Stripe CLI forwards events to a local server):
//   checkout sessions (monthly, Founding) with renewal terms → subscribe → access + dashboard billing card
//   → double-checkout guard → portal deep links (cancel, change plan, card, home) → cancel at period end
//   → resume → monthly→yearly switch → failed payment (past_due, keeps access, "Update card") → recovery
//   → immediate cancel (back to free) → can subscribe again → bad webhook signature rejected.
//
// Needs: the Stripe CLI (`brew install stripe/stripe-cli/stripe`), and in .env.local a test key plus the
// price ids from scripts/stripe-setup.mjs. Stop `npm run dev` first (both use the embedded database).
//
//   node --env-file=.env.local scripts/stripe-e2e.mjs
//
// It creates a throwaway test customer and deletes it at the end. No email is sent, no AI is called.

import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Stripe from 'stripe';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.E2E_PORT || 3100);
const BASE = `http://localhost:${PORT}`;
const key = process.env.STRIPE_SECRET_KEY || '';
if (!/^(sk|rk)_test_/.test(key)) {
  console.error('Needs a Stripe TEST key (sk_test_… or rk_test_…) in STRIPE_SECRET_KEY. Refusing to run.');
  process.exit(1);
}
for (const k of ['STRIPE_PRICE_PRO_MONTHLY', 'STRIPE_PRICE_PRO_ANNUAL']) {
  if (!process.env[k]) {
    console.error(`${k} is not set. Run scripts/stripe-setup.mjs and add its output to .env.local.`);
    process.exit(1);
  }
}
const stripe = new Stripe(key);
const children = [];
let failures = 0;
const log = (...a) => console.log(...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(cond, msg) {
  if (cond) log(`  ✓ ${msg}`);
  else {
    failures++;
    log(`  ✗ ${msg}`);
  }
  return cond;
}

// ---- tiny HTTP client with a cookie jar ----
const jar = new Map();
async function http(method, url, body, form) {
  const headers = { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; ') };
  if (body) headers['content-type'] = 'application/json';
  if (form) headers['content-type'] = 'application/x-www-form-urlencoded';
  const res = await fetch(url.startsWith('http') ? url : BASE + url, {
    method,
    redirect: 'manual',
    headers,
    body: body ? JSON.stringify(body) : form ? new URLSearchParams(form).toString() : undefined,
    signal: AbortSignal.timeout(120_000),
  });
  for (const c of res.headers.getSetCookie?.() ?? []) {
    const [pair] = c.split(';');
    const i = pair.indexOf('=');
    jar.set(pair.slice(0, i).trim(), pair.slice(i + 1));
  }
  return res;
}
const me = async () => (await http('GET', '/api/me')).json();
const dashboard = async () => (await (await http('GET', '/dashboard')).text()).replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&');
async function waitFor(what, fn, ms = 30_000) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    last = await fn().catch(() => false);
    if (last) return true;
    await sleep(1000);
  }
  return false;
}
const dashHas = (text) => waitFor(text, async () => (await dashboard()).includes(text));

// ---- processes ----
function run(cmd, args, env) {
  const p = spawn(cmd, args, { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  const out = [];
  p.stdout.on('data', (d) => out.push(d));
  p.stderr.on('data', (d) => out.push(d));
  p.output = () => Buffer.concat(out).toString();
  children.push(p);
  return p;
}
async function webhookSecret() {
  const p = spawn('stripe', ['listen', '--print-secret', '--api-key', key], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  const code = await new Promise((r) => p.on('exit', r)).catch(() => 1);
  const secret = out.trim().match(/whsec_\w+/)?.[0];
  if (code !== 0 || !secret) throw new Error('Could not run the Stripe CLI. Install it with: brew install stripe/stripe-cli/stripe');
  return secret;
}

async function main() {
  log('Starting Stripe CLI forwarder and app server (test mode)…');
  const secret = await webhookSecret();
  const listen = run('stripe', ['listen', '--api-key', key, '--forward-to', `${BASE}/api/stripe/webhook`], process.env);
  const env = {
    ...process.env,
    STRIPE_WEBHOOK_SECRET: secret,
    NEXT_PUBLIC_SITE_URL: BASE,
    NEXT_TELEMETRY_DISABLED: '1',
    NEXT_PUBLIC_FOUNDING_OFFER: '1',
    FOUNDING_START: new Date(Date.now() - 86_400_000).toISOString(),
    DEV_FAKE_BILLING: '',
  };
  for (const k of ['RESEND_API_KEY', 'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'DATABASE_URL', 'ELEVENLABS_API_KEY']) env[k] = '';
  const server = run(path.join(root, 'node_modules/.bin/next'), ['dev', '-p', String(PORT)], env);
  if (!(await waitFor('server', async () => (await fetch(BASE + '/api/me')).ok, 180_000))) throw new Error('server did not start:\n' + server.output().slice(-3000));
  if (!(await waitFor('listener', async () => /Ready!/.test(listen.output()), 30_000))) throw new Error('stripe listen did not start:\n' + listen.output());

  log('\nSign up');
  const email = `billing-e2e+${Date.now()}@example.com`;
  const login = await (await http('POST', '/api/auth/login', { email })).json();
  if (!check(!!login.devLink, 'login link issued')) throw new Error('no dev login link');
  const link = new URL(login.devLink);
  await http('GET', link.pathname + link.search);
  check((await me()).pro === false, 'new user is on the free plan');

  log('\nCheckout sessions');
  let r = await http('GET', '/checkout?plan=pro_monthly');
  let loc = r.headers.get('location') || '';
  check(r.status === 303 && loc.startsWith('https://checkout.stripe.com/'), `Pro monthly → Stripe Checkout (${r.status})`);
  const csId = loc.match(/cs_test_\w+/)?.[0];
  const cs = csId ? await stripe.checkout.sessions.retrieve(csId) : null;
  check(cs?.mode === 'subscription' && cs?.custom_text?.submit?.message?.includes('Renews automatically every month'), 'renewal terms shown above the pay button');
  check(cs?.allow_promotion_codes === true, 'promo codes allowed on regular checkout');
  const customerId = typeof cs?.customer === 'string' ? cs.customer : cs?.customer?.id;
  if (!check(!!customerId, 'Stripe customer created for the user')) throw new Error('no customer');

  r = await http('GET', '/checkout?plan=pro_annual&founding=1');
  loc = r.headers.get('location') || '';
  const fcs = loc.match(/cs_test_\w+/)?.[0] ? await stripe.checkout.sessions.retrieve(loc.match(/cs_test_\w+/)[0], { expand: ['discounts'] }) : null;
  if (process.env.STRIPE_COUPON_FOUNDING) {
    check(fcs?.discounts?.some((d) => (typeof d.coupon === 'string' ? d.coupon : d.coupon?.id) === process.env.STRIPE_COUPON_FOUNDING), 'Founding checkout applies the Founding coupon');
    check(fcs?.custom_text?.submit?.message?.includes('After that it renews automatically every year'), 'Founding checkout says what year two costs');
  } else log('  - STRIPE_COUPON_FOUNDING not set, skipping the Founding coupon check');

  log('\nSubscribe (what a completed Checkout does)');
  const pm = await stripe.paymentMethods.attach('pm_card_visa', { customer: customerId });
  await stripe.customers.update(customerId, { invoice_settings: { default_payment_method: pm.id } });
  let sub = await stripe.subscriptions.create({ customer: customerId, items: [{ price: process.env.STRIPE_PRICE_PRO_MONTHLY }], metadata: { plan: 'pro_monthly' } });
  check(await waitFor('pro', async () => (await me()).pro === true), 'webhook unlocks Pro');
  let d = await dashboard();
  check(d.includes('Plan & billing') && d.includes('Pro monthly'), 'dashboard shows the Plan & billing card');
  check(/\$29\/month, renews automatically on/.test(d), 'dashboard shows price and renewal date');
  check(d.includes('Cancel plan') && d.includes('Change plan') && d.includes('Invoices & billing'), 'Cancel plan, Change plan and Invoices buttons are visible');

  log('\nNo double billing');
  r = await http('GET', '/checkout?plan=pro_annual');
  check((r.headers.get('location') || '').includes('/dashboard?billing=already'), 'a second checkout is refused and sent to the dashboard');

  log('\nPortal deep links');
  for (const flow of ['cancel', 'change_plan', 'payment_method', 'home']) {
    r = await http('POST', '/billing/portal', null, { flow });
    check(r.status === 303 && (r.headers.get('location') || '').startsWith('https://billing.stripe.com/'), `${flow} → Stripe portal`);
  }

  log('\nCancel at period end, then resume');
  sub = await stripe.subscriptions.update(sub.id, { cancel_at_period_end: true });
  check(await dashHas('Canceled. You keep full access until'), 'dashboard says canceled, with the date access ends');
  d = await dashboard();
  check((await me()).pro === true, 'still Pro until the period ends');
  check(d.includes('Resume plan') && !d.includes('>Cancel plan<'), '"Resume plan" replaces "Cancel plan"');
  sub = await stripe.subscriptions.update(sub.id, { cancel_at_period_end: false });
  check(await dashHas('renews automatically on'), 'resume puts the renewal back');

  log('\nChange plan: monthly → yearly');
  sub = await stripe.subscriptions.update(sub.id, { items: [{ id: sub.items.data[0].id, price: process.env.STRIPE_PRICE_PRO_ANNUAL }], proration_behavior: 'always_invoice' });
  check(await dashHas('Pro yearly'), 'dashboard shows Pro yearly');
  check((await dashboard()).includes('$199/year'), 'dashboard shows $199/year');

  log('\nFailed payment');
  const bad = await stripe.paymentMethods.attach('pm_card_chargeCustomerFail', { customer: customerId });
  await stripe.customers.update(customerId, { invoice_settings: { default_payment_method: bad.id } });
  await stripe.subscriptions.update(sub.id, { default_payment_method: bad.id, billing_cycle_anchor: 'now', proration_behavior: 'none', payment_behavior: 'allow_incomplete' });
  check(await waitFor('past_due', async () => (await stripe.subscriptions.retrieve(sub.id)).status === 'past_due'), 'Stripe marks the subscription past due');
  check(await dashHas('Your last payment didn’t go through'), 'dashboard warns about the failed payment');
  check((await dashboard()).includes('Update card'), '"Update card" button shown');
  check((await me()).pro === true, 'access kept during the retry window');
  const latest = (await stripe.subscriptions.retrieve(sub.id)).latest_invoice;
  await stripe.subscriptions.update(sub.id, { default_payment_method: pm.id });
  await stripe.invoices.pay(typeof latest === 'string' ? latest : latest.id, { payment_method: pm.id });
  check(await dashHas('renews automatically on'), 'paying the invoice clears the warning');

  log('\nSubscription ends');
  await stripe.subscriptions.cancel(sub.id);
  check(await waitFor('free', async () => (await me()).pro === false), 'access removed when the subscription ends');
  d = await dashboard();
  check(d.includes('Your plan has ended') && d.includes('See plans'), 'dashboard says the plan ended and links to plans');
  r = await http('GET', '/checkout?plan=pro_monthly');
  check((r.headers.get('location') || '').startsWith('https://checkout.stripe.com/'), 'a former subscriber can subscribe again');

  log('\nWebhook security');
  r = await fetch(BASE + '/api/stripe/webhook', { method: 'POST', body: '{}', headers: { 'stripe-signature': 't=1,v1=bad' } });
  check(r.status === 400, `unsigned webhook rejected (${r.status})`);

  await stripe.customers.del(customerId).catch(() => {});
}

main()
  .catch((e) => {
    failures++;
    console.error('\n' + (e?.stack || e));
  })
  .finally(() => {
    for (const c of children) c.kill('SIGTERM');
    log(failures ? `\n${failures} check(s) failed` : '\nAll billing checks passed');
    process.exit(failures ? 1 : 0);
  });
