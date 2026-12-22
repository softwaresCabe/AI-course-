#!/usr/bin/env node
// End-to-end smoke test of the learner journey, run against a real Next.js dev server:
//   sign-up (magic link) → free lesson quiz → progress/resume → paywall → upgrade (DEV_FAKE_BILLING) →
//   paid lesson quiz → certificate exam + project → public certificate page.
//
// Usage: npm run test:e2e            (starts its own server on E2E_PORT, default 3100)
//        E2E_BASE_URL=http://localhost:3000 npm run test:e2e   (use a server you already started
//                                    with DEV_FAKE_BILLING=1 and no RESEND/ANTHROPIC keys)
//
// Needs no external services: embedded Postgres, no email provider (the login link comes back
// in the API response in development), no Anthropic key (project grading auto-accepts in dev).

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.E2E_PORT || 3100);
const BASE = (process.env.E2E_BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const FREE_COURSE = 'ai-quickstart';
const PAID_COURSE = 'prompting-that-works';

let server;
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

function loadCourse(slug) {
  return JSON.parse(fs.readFileSync(path.join(root, 'content/courses', slug, 'course.json'), 'utf8'));
}

/** Correct answers for objective questions (short-answer questions are left blank). */
function answerKey(questions) {
  const out = {};
  for (const q of questions) if (q.type !== 'short') out[q.id] = q.answer;
  return out;
}

// Minimal cookie jar: keeps the latest value of every cookie the server sets.
const jar = new Map();
function storeCookies(res) {
  for (const c of res.headers.getSetCookie?.() ?? []) {
    const [pair] = c.split(';');
    const i = pair.indexOf('=');
    jar.set(pair.slice(0, i).trim(), pair.slice(i + 1));
  }
}
const cookieHeader = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');

async function http(method, url, body) {
  const res = await fetch(url.startsWith('http') ? url : BASE + url, {
    method,
    redirect: 'manual',
    headers: { cookie: cookieHeader(), ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(120_000),
  });
  storeCookies(res);
  return res;
}
const json = async (res) => res.json().catch(() => ({}));

async function waitForServer() {
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(BASE + '/api/me', { signal: AbortSignal.timeout(60_000) });
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Server at ${BASE} did not come up within 3 minutes`);
}

async function startServer(adminEmail) {
  if (process.env.E2E_BASE_URL) return;
  const env = { ...process.env, ADMIN_EMAILS: adminEmail, DEV_FAKE_BILLING: '1', NEXT_TELEMETRY_DISABLED: '1', NEXT_PUBLIC_FOUNDING_OFFER: '1', FOUNDING_START: new Date(Date.now() - 86_400_000).toISOString() };
  // Blank (not delete) provider keys: Next.js loads .env.local but never overrides variables that are already set,
  // so this keeps a developer's real keys out of the test. No email, no charges, no AI spend.
  for (const k of ['RESEND_API_KEY', 'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'DATABASE_URL', 'ELEVENLABS_API_KEY']) env[k] = '';
  server = spawn(path.join(root, 'node_modules/.bin/next'), ['dev', '-p', String(PORT)], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  const out = [];
  server.stdout.on('data', (d) => out.push(d));
  server.stderr.on('data', (d) => out.push(d));
  server.on('exit', (code) => {
    if (code && !stopping) {
      console.error(Buffer.concat(out).toString().slice(-4000));
      console.error(`next dev exited with code ${code}`);
      process.exit(1);
    }
  });
}
let stopping = false;
function stopServer() {
  stopping = true;
  server?.kill('SIGTERM');
}

async function main() {
  const free = loadCourse(FREE_COURSE);
  const paid = loadCourse(PAID_COURSE);
  const email = `e2e+${Date.now()}@example.com`;

  await startServer(email);
  log(`Waiting for ${BASE} …`);
  await waitForServer();

  log('\nPublic pages');
  for (const p of ['/', '/pricing', '/courses', `/courses/${PAID_COURSE}`]) {
    const r = await http('GET', p);
    check(r.status === 200, `GET ${p} → ${r.status}`);
  }

  log('\nSign-up with a magic link');
  // The visitor followed a creator's link, then opens the email in a browser without those cookies.
  jar.set('ss_utm', encodeURIComponent(JSON.stringify({ utm_source: 'youtube', utm_medium: 'creator', utm_campaign: 'e2e-creator' })));
  const login = await http('POST', '/api/auth/login', { email });
  jar.delete('ss_utm');
  const loginBody = await json(login);
  if (!check(login.status === 200 && loginBody.devLink, 'login link issued')) throw new Error('cannot continue without a login link');
  // The link is built from NEXT_PUBLIC_SITE_URL; follow its path on the server under test.
  const link = new URL(loginBody.devLink);
  const verify = await http('GET', link.pathname + link.search);
  check(verify.status >= 300 && verify.status < 400, `verify link redirects (${verify.status})`);
  check((verify.headers.get('location') || '').includes('welcome=1'), 'new account lands on the welcome dashboard');
  let me = await json(await http('GET', '/api/me'));
  check(me.signedIn === true && me.pro === false, 'signed in on the free plan');
  for (const evil of ['https://example.com/', '//example.com', '/\\example.com']) {
    const lr = await http('GET', `/login?next=${encodeURIComponent(evil)}`);
    const to = lr.headers.get('location') || '';
    check(lr.status >= 300 && lr.status < 400 && to.endsWith('/dashboard'), `login ignores an off-site next (${evil})`);
  }

  const premature = await (await http('GET', '/dashboard?welcome=pro')).text();
  check(premature.includes('Confirming your subscription') && !premature.includes('Welcome to Pro!'), 'unverified checkout cannot show a success banner');
  log('\nFree lesson quiz');
  const freeLesson = free.lessons[0];
  const fq = await http('POST', '/api/quiz', { course: FREE_COURSE, lesson: freeLesson.slug, answers: answerKey(freeLesson.quiz) });
  const fqBody = await json(fq);
  check(fq.status === 200 && fqBody.saved === true, 'quiz graded and progress saved');
  check(fqBody.results?.every((r) => r.correct || freeLesson.quiz.find((q) => q.id === r.id)?.type === 'short'), 'all objective answers marked correct');
  check(fqBody.completed === true && fqBody.courseDone === 1, `passing the quiz completes the lesson (${fqBody.courseDone}/${fqBody.courseTotal})`);

  log('\nProgress and resume');
  const failLesson = free.lessons[1];
  const fail = await json(await http('POST', '/api/quiz', { course: FREE_COURSE, lesson: failLesson.slug, answers: {} }));
  check(fail.completed === false && fail.courseDone === 1, 'a failed quiz does not mark the lesson complete');
  await http('GET', `/learn/${FREE_COURSE}/${failLesson.slug}`);
  const imp = await json(
    await http('POST', '/api/progress', { items: { [`${FREE_COURSE}/${free.lessons[2].slug}`]: 100, [`${PAID_COURSE}/${paid.lessons[1].slug}`]: 100, [`${FREE_COURSE}/${free.lessons[3]?.slug}`]: 10 } }),
  );
  check(imp.imported === 1, `signed-out progress moves into the account, locked or failed lessons don't (${imp.imported})`);
  const dash = await (await http('GET', '/dashboard')).text();
  check(dash.includes('Up next:') && dash.includes(`/learn/${FREE_COURSE}/${failLesson.slug}`), 'dashboard Continue links straight to the next unfinished lesson');

  log('\nLesson feedback and problem reports');
  const secret = `e2e private comment ${Date.now()}`;
  const lessonHtml = await (await http('GET', `/learn/${FREE_COURSE}/${freeLesson.slug}`)).text();
  check(lessonHtml.includes('data-testid="lesson-feedback"'), 'lesson page shows "Was this lesson useful?"');
  const vote = await http('POST', '/api/feedback', { kind: 'lesson', course: FREE_COURSE, lesson: freeLesson.slug, useful: false, comment: secret });
  check(vote.status === 200, `lesson feedback saved (${vote.status})`);
  const rs = await http('POST', '/api/feedback', { kind: 'problem', course: FREE_COURSE, lesson: freeLesson.slug, target: 'slide', ref: '1', category: 'typo', comment: 'e2e slide report' });
  check(rs.status === 200, `slide problem report saved (${rs.status})`);
  const rq = await http('POST', '/api/feedback', { kind: 'problem', course: FREE_COURSE, lesson: freeLesson.slug, target: 'question', ref: freeLesson.quiz[0].id, category: 'confusing' });
  check(rq.status === 200, `question problem report saved (${rq.status})`);
  const bad = await http('POST', '/api/feedback', { kind: 'problem', course: FREE_COURSE, lesson: freeLesson.slug, target: 'slide', ref: '999', category: 'typo' });
  check(bad.status === 404, `report on a slide that doesn't exist is rejected (${bad.status})`);
  const early = await http('POST', '/api/feedback', { kind: 'course', course: FREE_COURSE, stars: 5 });
  check(early.status === 409, `course rating needs an exam attempt first (${early.status})`);

  log('\nPaywall');
  const paidLesson = paid.lessons[1];
  const blocked = await http('POST', '/api/quiz', { course: PAID_COURSE, lesson: paidLesson.slug, answers: {} });
  check(blocked.status === 402, `paid lesson blocked before upgrade (${blocked.status})`);
  const lessonPage = await (await http('GET', `/learn/${PAID_COURSE}/${paidLesson.slug}`)).text();
  const leaked = paidLesson.quiz.some((q) => q.explanation && lessonPage.includes(q.explanation));
  check(!leaked, 'quiz explanations are not sent to the browser');

  log('\nUpgrade as a Founding Member (fake billing)');
  const spots = async () => Number(((await (await http('GET', '/founding')).text()).match(/data-testid="spots-left"[^>]*>([\d,]+)</) || [])[1]?.replace(/,/g, ''));
  const before = await spots();
  check(Number.isFinite(before), `founding page shows a live counter (${before} spots left)`);
  const co = await http('GET', '/checkout?plan=pro_annual&founding=1');
  check((co.headers.get('location') || '').includes('welcome=pro'), 'checkout grants Pro');
  const after = await spots();
  check(after === before - 1, `founding counter went down by one (${after})`);
  me = await json(await http('GET', '/api/me'));
  check(me.pro === true, 'account is now Pro');
  const pq = await http('POST', '/api/quiz', { course: PAID_COURSE, lesson: paidLesson.slug, answers: answerKey(paidLesson.quiz) });
  check(pq.status === 200, `paid lesson quiz unlocked (${pq.status})`);

  log('\nCertificate');
  const name = 'Ada E2E Tester';
  const submission = {
    requestId: crypto.randomUUID(),
    course: PAID_COURSE,
    name,
    answers: answerKey(paid.assessment.questions),
    project: 'End-to-end test submission. '.repeat(5),
  };
  const tooLong = await http('POST', '/api/assessment', { ...submission, project: 'x'.repeat(15001) });
  check(tooLong.status === 400, 'oversized project rejected before grading');
  const exam = await http('POST', '/api/assessment', submission);
  const examBody = await json(exam);
  check(exam.status === 200 && examBody.passed === true, `exam passed (${examBody.percent ?? exam.status}%)`);
  const replay = await json(await http('POST', '/api/assessment', submission));
  check(replay.certificateId === examBody.certificateId && replay.attemptsRemaining === 2, 'retry recovers the original grade without a second attempt');
  const attempt = () => http('POST', '/api/assessment', { ...submission, answers: {}, requestId: crypto.randomUUID() });
  const failed = await attempt();
  check(failed.status === 200, 'second attempt accepted');
  const review = await json(failed);
  check(review.wrong.length > 0 && review.wrong.every(q => !q.correctAnswer && !q.explanation), 'failed exam gives review prompts without the answer key');
  const race = await Promise.all([attempt(), attempt(), attempt()]);
  check(race.filter(r => r.status === 200).length === 1 && race.every(r => [200, 409, 429].includes(r.status)), 'only one remaining attempt can be claimed');
  check((await attempt()).status === 429, 'daily exam limit enforced');
  if (check(/^WS-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(examBody.certificateId || ''), `certificate issued (${examBody.certificateId})`)) {
    const cert = await http('GET', `/certificates/${examBody.certificateId}`);
    const html = await cert.text();
    check(cert.status === 200 && html.includes(name), 'public verification page shows the learner');
  }

  log('\nCourse rating and quality dashboard');
  const rating = await http('POST', '/api/feedback', { kind: 'course', course: PAID_COURSE, stars: 4, recommend: true, comment: secret + ' (rating)' });
  check(rating.status === 200, `course rating saved after the exam (${rating.status})`);
  const coursePage = await (await http('GET', `/courses/${FREE_COURSE}`)).text();
  check(!coursePage.includes(secret), 'private comments never appear on public pages');
  if (!process.env.E2E_BASE_URL) {
    const admin = await http('GET', '/admin');
    const adminHtml = await admin.text();
    check(admin.status === 200 && adminHtml.includes('Course quality'), `admin shows the course quality section (${admin.status})`);
    check(adminHtml.includes('e2e-creator'), 'signup source survives opening the email in another browser');
    check(adminHtml.includes(secret), 'admin shows the new private comment');
    check(adminHtml.includes('e2e slide report'), 'admin shows the open problem report');
    check(admin.headers.get('x-content-type-options') === 'nosniff', 'security headers are present');
    const previous = jar.get('ss_session');
    await http('POST', '/api/auth/logout');
    jar.set('ss_session', previous);
    check((await json(await http('GET', '/api/me'))).signedIn === false, 'server invalidates signed-out session');
    const sessions = [];
    for (let i = 0; i < 2; i++) {
      const link = new URL((await json(await http('POST', '/api/auth/login', { email }))).devLink);
      await http('GET', link.pathname + link.search);
      sessions.push(jar.get('ss_session'));
    }
    check((await http('POST', '/api/auth/login', {email})).status === 429, 'fourth link in ten minutes throttled');
    await fetch(BASE + '/api/auth/logout', {method: 'POST', redirect: 'manual', headers: {cookie:cookieHeader()}, body:new URLSearchParams({everywhere:'1'})});
    jar.set('ss_session', sessions[0]);
    check((await json(await http('GET', '/api/me'))).signedIn === false, 'global logout invalidates other sessions');
  }
}

main()
  .catch((e) => {
    failures++;
    console.error('\n' + (e?.stack || e));
  })
  .finally(() => {
    stopServer();
    log(failures ? `\n${failures} check(s) failed` : '\nAll end-to-end checks passed');
    process.exit(failures ? 1 : 0);
  });
