#!/usr/bin/env node
// Browser UI/UX check: opens the real pages in headless Chrome at desktop and phone sizes and fails on
// layout bugs a person would hit, including in error states that the happy-path e2e test never sees.
//
//   Every page × viewport: no JS errors, no sideways scroll, no squashed or zero-size form fields and
//   buttons, no critical accessibility problems (axe-core).
//   Every sign-up form: forces an API error, a rate limit and a network failure, then checks that the
//   email box stays full width, can be edited and resubmitted, and that the error is announced.
//
// Usage: npm run test:ui            (starts `next start` on UI_PORT, default 3101, if a build exists, else `next dev`)
//        UI_BASE_URL=http://localhost:3000 npm run test:ui
// Screenshots of every failure go to .ui-check/ (uploaded as a CI artifact). UI_SCREENSHOTS=all saves every
// page and error state too, for a person or an AI reviewer to look over (see ops/runbooks/ui-bug-hunt.md).
// Uses the Chrome already installed on the machine (GitHub runners have it), so no browser download.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.UI_PORT || 3101);
const BASE = (process.env.UI_BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const OUT = path.join(root, '.ui-check');
const ALL_SHOTS = process.env.UI_SCREENSHOTS === 'all';
const AXE = fs.readFileSync(path.join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true },
];

const free = JSON.parse(fs.readFileSync(path.join(root, 'content/courses/ai-quickstart/course.json'), 'utf8'));
const firstLesson = `/learn/${free.slug}/${free.lessons[0].slug}`;
const guide = fs.readdirSync(path.join(root, 'content/guides')).find((f) => f.endsWith('.md'))?.replace(/\.md$/, '');

const PAGES = ['/', '/login', '/pricing', '/courses', `/courses/${free.slug}`, firstLesson, '/guides', ...(guide ? [`/guides/${guide}`] : []), '/teams', '/founding', '/legal/terms', '/this-page-does-not-exist'];

// Pages with the email sign-up form, and which one to use on each.
const SIGNUP_FORMS = ['/login', '/', firstLesson];
const FAILURES = [
  { name: 'invalid email', fulfill: { status: 400, body: { error: 'Please enter a valid email.' } } },
  { name: 'rate limited', fulfill: { status: 429, body: { error: 'We just sent you a link. Check your inbox (and spam) or try again in a few minutes.' } } },
  { name: 'email provider down', fulfill: { status: 502, body: { error: 'We couldn’t send the email. Please try again shortly.' } } },
  { name: 'server crash (HTML 500)', fulfill: { status: 500, body: '<html>Internal Server Error</html>', contentType: 'text/html' } },
  { name: 'network failure', abort: true },
];

let failures = 0;
const log = (...a) => console.log(...a);
function check(cond, msg) {
  if (cond) log(`  ✓ ${msg}`);
  else {
    failures++;
    log(`  ✗ ${msg}`);
  }
  return cond;
}
const warnings = new Map();
function warn(where, list) {
  for (const w of new Set(list)) warnings.set(w, [...(warnings.get(w) || []), where]);
}
/** Load a page; a dev server keeps a socket open, so "network idle" is a best-effort wait. */
async function open(page, url) {
  const res = await page.goto(BASE + url, { waitUntil: 'load', timeout: 180_000 });
  await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => {});
  return res;
}
const slug = (s) => s.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';
async function shot(page, name) {
  fs.mkdirSync(OUT, { recursive: true });
  const file = path.join(OUT, `${slug(name)}.png`);
  await page.screenshot({ path: file, fullPage: true }).catch(() => {});
  log(`    screenshot: ${path.relative(root, file)}`);
}

// ---------- server ----------
let server;
let stopping = false;
async function startServer() {
  if (process.env.UI_BASE_URL) return;
  const env = { ...process.env, DEV_FAKE_BILLING: '1', NEXT_TELEMETRY_DISABLED: '1' };
  for (const k of ['RESEND_API_KEY', 'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'DATABASE_URL', 'ELEVENLABS_API_KEY']) env[k] = '';
  // Test the production build when there is one (CI builds first): it is what people get, and it doesn't
  // recompile and reload pages mid-check like `next dev` does.
  // The production server needs a real DB. Never inherit a developer's DATABASE_URL.
  if (process.env.UI_DATABASE_URL) {
    const db = new URL(process.env.UI_DATABASE_URL);
    if (!['127.0.0.1', 'localhost'].includes(db.hostname) || db.pathname !== '/wrenstep_ui') throw new Error('Use a local wrenstep_ui database');
    env.DATABASE_URL = db.href;
  }
  const prod = !!env.DATABASE_URL && process.env.UI_DEV !== '1' && fs.existsSync(path.join(root, '.next/BUILD_ID'));
  log(`Starting next ${prod ? 'start (production build)' : 'dev'} on :${PORT}`);
  server = spawn(path.join(root, 'node_modules/.bin/next'), [prod ? 'start' : 'dev', '-H', '127.0.0.1', '-p', String(PORT)], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  const out = [];
  server.stdout.on('data', (d) => out.push(d));
  server.stderr.on('data', (d) => out.push(d));
  server.on('exit', (code) => {
    if (code && !stopping) {
      console.error(Buffer.concat(out).toString().slice(-4000));
      process.exit(1);
    }
  });
}
async function waitForServer() {
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(BASE + '/api/me', { signal: AbortSignal.timeout(60_000) })).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Server at ${BASE} did not come up within 3 minutes`);
}

// ---------- generic page checks ----------
/** Runs in the page: finds layout problems a person would notice. */
function layoutProblems() {
  const problems = [];
  const warnings = [];
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw + 1) {
    const wide = [...document.querySelectorAll('body *')]
      .filter((el) => el.getBoundingClientRect().right > vw + 1 && getComputedStyle(el).position !== 'fixed')
      .slice(-1)[0];
    problems.push(`page scrolls sideways (${document.documentElement.scrollWidth}px wide in a ${vw}px window)${wide ? ` – widest: <${wide.tagName.toLowerCase()} class="${wide.className}">` : ''}`);
  }
  const visible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || el.closest('[hidden],[aria-hidden="true"],.sr-only')) return false;
    if (el.classList.contains('sr-only')) return false;
    return el.getClientRects().length > 0;
  };
  for (const el of document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea, select')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    const minW = Math.min(120, vw * 0.4);
    if (r.width < minW || r.height < 24) problems.push(`form field #${el.id || el.name || el.type} is squashed (${Math.round(r.width)}×${Math.round(r.height)}px)`);
  }
  for (const el of document.querySelectorAll('button, a.btn-primary, a.btn-dark, a.btn-ghost')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    const name = (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40);
    // Collapsed to (almost) nothing = broken. Under 24px (WCAG 2.2 target size) = worth a look, not a blocker.
    if (r.width < 4 || r.height < 4) problems.push(`button "${name}" has collapsed (${Math.round(r.width)}×${Math.round(r.height)}px)`);
    else if (r.width < 24 || r.height < 24) warnings.push(`button "${name}" is a small tap target (${Math.round(r.width)}×${Math.round(r.height)}px)`);
  }
  return { problems, warnings };
}

async function axeCritical(page) {
  await page.addScriptTag({ content: AXE });
  const res = await page.evaluate(async () => {
    // eslint-disable-next-line no-undef
    const r = await axe.run(document, { resultTypes: ['violations'] });
    return r.violations.filter((v) => v.impact === 'critical').map((v) => `${v.id}: ${v.help} (${v.nodes.length}×, e.g. ${v.nodes[0]?.target?.join(' ')})`);
  });
  return res;
}

async function checkPage(ctx, vp, url) {
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    // React hydration mismatches and runtime errors show up as console errors.
    if (m.type() === 'error' && !/Failed to load resource|favicon|Download the React DevTools|\[Fast Refresh\]|webpack-hmr|_next\/webpack/i.test(m.text())) errors.push(m.text().slice(0, 300));
  });
  const res = await open(page, url);
  const expected = url === '/this-page-does-not-exist' ? 404 : 200;
  let ok = check(res?.status() === expected, `${vp.name} ${url} loads (${res?.status()})`);
  const { problems, warnings: small } = await page.evaluate(layoutProblems);
  warn(`${vp.name} ${url}`, small);
  ok = check(problems.length === 0, `${vp.name} ${url} layout${problems.length ? ':\n      - ' + problems.join('\n      - ') : ''}`) && ok;
  const a11y = await axeCritical(page);
  ok = check(a11y.length === 0, `${vp.name} ${url} no critical accessibility problems${a11y.length ? ':\n      - ' + a11y.join('\n      - ') : ''}`) && ok;
  ok = check(errors.length === 0, `${vp.name} ${url} no browser errors${errors.length ? ':\n      - ' + errors.join('\n      - ') : ''}`) && ok;
  if (!ok || ALL_SHOTS) await shot(page, `${vp.name}-${url}`);
  await page.close();
}

// ---------- sign-up form error states ----------
async function checkSignupForm(ctx, vp, url, failure) {
  const page = await ctx.newPage();
  const label = `${vp.name} ${url} sign-up after "${failure.name}"`;
  await page.route('**/api/auth/login', (route) => {
    if (failure.abort) return route.abort('internetdisconnected');
    const f = failure.fulfill;
    return route.fulfill({ status: f.status, contentType: f.contentType || 'application/json', body: typeof f.body === 'string' ? f.body : JSON.stringify(f.body) });
  });
  await open(page, url);
  const input = page.locator('#email-start');
  await input.scrollIntoViewIfNeeded();
  const before = await input.boundingBox();
  const form = input.locator('xpath=ancestor::form');
  const button = form.locator('button');
  await input.fill('learner@example.com');
  await button.click();
  const alert = form.getByRole('alert');
  const shown = await alert.waitFor({ state: 'visible', timeout: 10_000 }).then(() => true, () => false);
  let ok = check(shown, `${label}: error message shown`);
  ok = check((await alert.textContent().catch(() => ''))?.trim().length > 10, `${label}: error message is readable`) && ok;
  const after = await input.boundingBox();
  ok = check(!!after && !!before && after.width >= before.width * 0.9 && after.width >= 120, `${label}: email box keeps its size (${Math.round(before?.width ?? 0)}px → ${Math.round(after?.width ?? 0)}px)`) && ok;
  ok = check(Math.abs((after?.height ?? 0) - (before?.height ?? 0)) < 4, `${label}: email box keeps its height (${Math.round(before?.height ?? 0)}px → ${Math.round(after?.height ?? 0)}px)`) && ok;
  const { problems } = await page.evaluate(layoutProblems);
  ok = check(problems.length === 0, `${label}: layout${problems.length ? ':\n      - ' + problems.join('\n      - ') : ''}`) && ok;
  // The person can fix the address and try again.
  await input.click();
  await input.press('End');
  await input.pressSequentially('m');
  ok = check((await input.inputValue()) === 'learner@example.comm', `${label}: email box can still be edited`) && ok;
  ok = check(await button.isEnabled(), `${label}: button can be pressed again`) && ok;
  if (!ok || ALL_SHOTS) await shot(page, label);
  await page.close();
}

async function checkSignupSuccess(ctx, vp, url) {
  const page = await ctx.newPage();
  await open(page, url);
  const input = page.locator('#email-start');
  await input.scrollIntoViewIfNeeded();
  await input.fill(`ui+${vp.name}${Date.now()}@example.com`);
  await input.locator('xpath=ancestor::form').locator('button').click();
  const sent = await page.getByText('Check your inbox').waitFor({ timeout: 15_000 }).then(() => true, () => false);
  const ok = check(sent, `${vp.name} ${url} sign-up success shows "Check your inbox"`);
  if (!ok) await shot(page, `${vp.name}-${url}-signup-success`);
  await page.close();
}

// ---------- main ----------
async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  await startServer();
  log(`Waiting for ${BASE} …`);
  await waitForServer();
  const browser = await chromium.launch({ channel: process.env.UI_BROWSER_CHANNEL || 'chrome' });
  try {
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch, reducedMotion: 'reduce' });
      log(`\nPages (${vp.name} ${vp.width}×${vp.height})`);
      for (const url of PAGES) await checkPage(ctx, vp, url);
      log(`\nSign-up form error states (${vp.name})`);
      for (const url of SIGNUP_FORMS) for (const f of FAILURES) await checkSignupForm(ctx, vp, url, f);
      await checkSignupSuccess(ctx, vp, '/login');
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
}

main()
  .catch((e) => {
    failures++;
    console.error('\n' + (e?.stack || e));
  })
  .finally(() => {
    stopping = true;
    server?.kill('SIGTERM');
    if (warnings.size) {
      log(`\nWarnings (not failing the build): ${warnings.size}`);
      for (const [w, where] of warnings) log(`  ! ${w} – ${[...new Set(where)].join(', ')}`);
    }
    log(failures ? `\n${failures} UI check(s) failed. Screenshots in .ui-check/` : '\nAll UI checks passed');
    process.exit(failures ? 1 : 0);
  });
