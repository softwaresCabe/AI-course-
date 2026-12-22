#!/usr/bin/env node
// Billing end-to-end test against a real Stripe TEST-mode account. Never runs with a live key.
//
// What it checks, through the app's real webhook (Stripe CLI forwards events to a local server):
//   checkout sessions (monthly, Founding) with renewal terms → subscribe → access + dashboard billing card
//   → double-checkout guard → portal deep links (cancel, change plan, card, home) → cancel at period end
//   → resume → monthly→yearly switch → failed payment (past_due, keeps access, "Update card") → recovery
//   → immediate cancel (back to free) → can subscribe again → Teams (buy, seats, cancel via cancel_at)
//   → bad webhook signature rejected.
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
let customerId;
let referredCustomer;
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
  // Own process group, so cleanup also stops anything the command starts (next dev workers, the CLI).
  const p = spawn(cmd, args, { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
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
  const listen = run('stripe', ['listen', '--api-key', key, '--all-snapshot', '--forward-to', `${BASE}/api/stripe/webhook`], process.env);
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
  const sessions = await Promise.all([1, 2].map(() => http('GET', '/checkout?plan=pro_monthly')));
  let r = sessions[0];
  check(r.status === 303 && r.headers.get('location') === sessions[1].headers.get('location'), 'simultaneous checkouts reuse one Stripe session');
  let loc = r.headers.get('location') || '';
  check(r.status === 303 && loc.startsWith('https://checkout.stripe.com/'), `Pro monthly → Stripe Checkout (${r.status})`);
  const csId = loc.match(/cs_test_\w+/)?.[0];
  const cs = csId ? await stripe.checkout.sessions.retrieve(csId) : null;
  check(cs?.mode === 'subscription' && cs?.custom_text?.submit?.message?.includes('Renews automatically every month'), 'renewal terms shown above the pay button');
  check(cs?.allow_promotion_codes === true, 'promo codes allowed on regular checkout');
  customerId = typeof cs?.customer === 'string' ? cs.customer : cs?.customer?.id;
  if (!check(!!customerId, 'Stripe customer created for the user')) throw new Error('no customer');

  r = await http('GET', '/checkout?plan=pro_annual&founding=1');
  loc = r.headers.get('location') || '';
  if (csId) check((await stripe.checkout.sessions.retrieve(csId)).status === 'expired', 'changing plan expires the earlier checkout');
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
  check(await waitFor('confirmation email', async () => /subject: Your Wrenstep plan is active[\s\S]*\$29 per month/.test(server.output()), 10_000), 'confirmation email states the renewal terms');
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
  // Coming back from the portal (?billing=updated) must show the change at once, without waiting for the webhook.
  const back = (await (await http('GET', '/dashboard?billing=updated')).text()).replace(/&#x27;|&#39;/g, "'");
  check(back.includes('Canceled. You keep full access until'), 'returning from the portal shows the cancel immediately');
  check(await dashHas('Canceled. You keep full access until'), 'dashboard says canceled, with the date access ends');
  d = await dashboard();
  check((await me()).pro === true, 'still Pro until the period ends');
  check(d.includes('Resume plan') && !d.includes('>Cancel plan<'), '"Resume plan" replaces "Cancel plan"');
  check(d.includes('Nothing is charged today'), 'resume explains the next charge and date');
  r = await http('POST', '/billing/resume', null, {});
  check((r.headers.get('location') || '').includes('billing=resumed'), 'Resume plan works from our own dashboard (one click)');
  check((await stripe.subscriptions.retrieve(sub.id)).cancel_at_period_end === false, 'Stripe no longer has a cancel scheduled');
  check(await dashHas('renews automatically on'), 'resume puts the renewal back');

  log('\nChange plan: monthly → yearly');
  sub = await stripe.subscriptions.update(sub.id, { items: [{ id: sub.items.data[0].id, price: process.env.STRIPE_PRICE_PRO_ANNUAL }], proration_behavior: 'always_invoice' });
  check(await dashHas('Pro yearly'), 'dashboard shows Pro yearly');
  check((await dashboard()).includes('$199/year'), 'dashboard shows $199/year');

  log('\nFailed payment');
  const bad = await stripe.paymentMethods.attach('pm_card_chargeCustomerFail', { customer: customerId });
  await stripe.customers.update(customerId, { invoice_settings: { default_payment_method: bad.id } });
  // An immediate prorated charge on the failing card (a second unit, invoiced now) makes the payment fail.
  await stripe.subscriptions.update(sub.id, {
    default_payment_method: bad.id,
    items: [{ id: sub.items.data[0].id, quantity: 2 }],
    proration_behavior: 'always_invoice',
    payment_behavior: 'allow_incomplete',
  });
  check(await waitFor('past_due', async () => (await stripe.subscriptions.retrieve(sub.id)).status === 'past_due'), 'Stripe marks the subscription past due');
  check(await dashHas('Your last payment didn’t go through'), 'dashboard warns about the failed payment');
  check((await dashboard()).includes('Update card'), '"Update card" button shown');
  check((await me()).pro === true, 'access kept during the retry window');
  const latest = (await stripe.subscriptions.retrieve(sub.id)).latest_invoice;
  await stripe.subscriptions.update(sub.id, { default_payment_method: pm.id });
  await stripe.invoices.pay(typeof latest === 'string' ? latest : latest.id, { payment_method: pm.id });
  // A past-due card also says "renews automatically", so wait for the warning itself to go away.
  check(await waitFor('recovered', async () => !(await dashboard()).includes('Your last payment didn’t go through')), 'paying the invoice clears the warning');

  log('\nPro → Teams (one subscription, prorated)');
  if (process.env.STRIPE_PRICE_TEAMS_ANNUAL) {
    r = await http('GET', '/checkout?plan=teams_annual&seats=3&team=Switch%20Team');
    const sw = r.headers.get('location') || '';
    check(sw.includes('/billing/switch-to-teams'), 'buying Teams as a Pro customer goes to the switch page, not a second checkout');
    const page = await (await http('GET', sw.replace(/^https?:\/\/[^/]+/, ''))).text();
    check(page.includes('Charged today') && page.includes('Keep my Pro plan'), 'switch page shows the amount due today and a way out');
    r = await http('POST', '/billing/switch-to-teams/confirm', null, { seats: '3', team: 'Switch Team' });
    check((r.headers.get('location') || '').includes('welcome=teams'), 'switch confirmed');
    check(await dashHas('Teams (3 seats)'), 'dashboard shows Teams (3 seats) on the same subscription');
    check((await stripe.subscriptions.list({ customer: customerId, status: 'active' })).data.length === 1, 'still exactly one active subscription');
  } else log('  - STRIPE_PRICE_TEAMS_ANNUAL not set, skipping');

  log('\nSubscription ends');
  await stripe.subscriptions.cancel(sub.id);
  check(await waitFor('free', async () => (await me()).pro === false), 'access removed when the subscription ends');
  d = await dashboard();
  check(d.includes('Your plan has ended') && d.includes('See plans'), 'dashboard says the plan ended and links to plans');
  r = await http('GET', '/checkout?plan=pro_monthly');
  check((r.headers.get('location') || '').startsWith('https://checkout.stripe.com/'), 'a former subscriber can subscribe again');

  log('\nTeams: buy, change seats, cancel the way the portal does');
  if (process.env.STRIPE_PRICE_TEAMS_ANNUAL) {
    r = await http('GET', '/checkout?plan=teams_annual&seats=3&team=E2E%20Team');
    const tcs = (r.headers.get('location') || '').match(/cs_test_\w+/)?.[0];
    const tSession = tcs ? await stripe.checkout.sessions.retrieve(tcs, { expand: ['line_items'] }) : null;
    check(tSession?.line_items?.data[0]?.quantity === 3, 'Teams checkout for 3 seats');
    check(tSession?.custom_text?.submit?.message?.includes('per seat'), 'Teams renewal terms say per seat');
    let team = await stripe.subscriptions.create({
      customer: customerId,
      default_payment_method: pm.id,
      items: [{ price: process.env.STRIPE_PRICE_TEAMS_ANNUAL, quantity: 3 }],
      metadata: { plan: 'teams_annual', team_name: 'E2E Team' },
    });
    // The plan that just ended also reads "Teams (3 seats)", so wait for the new team and access first.
    await dashHas('Team: E2E Team');
    await waitFor('pro', async () => (await me()).pro === true);
    check(await dashHas('Teams (3 seats)'), 'dashboard shows Teams (3 seats)');
    check((await dashboard()).includes('Team: E2E Team'), 'team section with invite link');
    check((await me()).pro === true, 'team owner has Pro access');
    const invite = (await dashboard()).match(/\/teams\/join\/[A-Z0-9]+/)?.[0];
    if (check(!!invite, 'owner has a team invite URL')) {
      const owner = new Map(jar);
      jar.clear();
      const guest = await (await http('POST', '/api/auth/login', { email: `invite+${Date.now()}@example.com` })).json();
      const verify = new URL(guest.devLink);
      await http('GET', verify.pathname + verify.search);
      const html = await (await http('GET', invite)).text();
      check(html.includes('Accept invitation') && !(await me()).pro, 'viewing an invite requires consent and grants no access');
      jar.clear();
      for (const [key, value] of owner) jar.set(key, value);
    }
    team = await stripe.subscriptions.update(team.id, { items: [{ id: team.items.data[0].id, quantity: 5 }], proration_behavior: 'always_invoice' });
    check(await dashHas('Teams (5 seats)'), 'seat change shows 5 seats');
    // The portal schedules a cancel with cancel_at (newer API), not cancel_at_period_end.
    const periodEnd = team.items.data[0].current_period_end;
    await stripe.subscriptions.update(team.id, { cancel_at: periodEnd });
    check(await dashHas('Canceled. You keep full access until'), 'cancel via cancel_at shows as canceled with an end date');
    check((await dashboard()).includes('Resume plan'), '"Resume plan" shown after a cancel_at cancel');
    r = await http('POST', '/billing/resume', null, {});
    check((await stripe.subscriptions.retrieve(team.id)).cancel_at === null, 'Resume plan clears a portal-style cancel_at');
    check(await dashHas('renews automatically on'), 'resuming shows the renewal again');
    await stripe.subscriptions.cancel(team.id);
    check(await waitFor('free', async () => (await me()).pro === false), 'access removed when the team plan ends');
  } else log('  - STRIPE_PRICE_TEAMS_ANNUAL not set, skipping Teams');

  log('\nReferral credits');
  const code = (await dashboard()).match(/\?ref=([A-Z0-9]+)/)?.[1];
  if (check(!!code, 'referral code displayed')) {
    jar.clear();
    jar.set('ss_ref', code);
    const referred = await (await http('POST', '/api/auth/login', {email: `referred+${Date.now()}@example.com`})).json();
    const verify = new URL(referred.devLink);
    await http('GET', verify.pathname + verify.search);
    const checkout = await http('GET', '/checkout?plan=pro_monthly');
    const sessionId = checkout.headers.get('location')?.match(/cs_test_\w+/)?.[0];
    referredCustomer = (await stripe.checkout.sessions.retrieve(sessionId)).customer;
    const card = await stripe.paymentMethods.attach('pm_card_visa', {customer: referredCustomer});
    await stripe.subscriptions.create({customer: referredCustomer, default_payment_method: card.id, items:[{price:process.env.STRIPE_PRICE_PRO_MONTHLY}]});
    const credits = async id => (await stripe.customers.listBalanceTransactions(id)).data.filter(t => t.metadata?.learner && t.amount === -2900);
    check(await waitFor('credits', async () => (await credits(customerId)).length === 1), 'referral credit issued');
    await Promise.all([http('GET', '/dashboard?billing=updated'), http('GET', '/dashboard?billing=updated')]);
    check((await credits(customerId)).length === 1 && (await credits(referredCustomer)).length === 1, 'repeated subscription sync leaves one credit on each account');
  }

  log('\nWebhook security');
  r = await fetch(BASE + '/api/stripe/webhook', { method: 'POST', body: '{}', headers: { 'stripe-signature': 't=1,v1=bad' } });
  check(r.status === 400, `unsigned webhook rejected (${r.status})`);

}

main()
  .catch((e) => {
    failures++;
    console.error('\n' + (e?.stack || e));
  })
  .finally(async () => {
    // Always clean up, even after a failure: delete the throwaway customer (cancels its subscriptions) and stop processes.
    if (referredCustomer) await stripe.customers.del(referredCustomer).catch(() => {});
    if (customerId) await stripe.customers.del(customerId).catch(() => {});
    for (const c of children) {
      try {
        process.kill(-c.pid, 'SIGTERM');
      } catch {}
    }
    await sleep(1500);
    for (const c of children) {
      try {
        process.kill(-c.pid, 'SIGKILL');
      } catch {}
    }
    log(failures ? `\n${failures} check(s) failed` : '\nAll billing checks passed');
    process.exit(failures ? 1 : 0);
  });
