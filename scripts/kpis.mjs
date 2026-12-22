#!/usr/bin/env node
import { postgresOptions } from '../lib/postgres.mjs';
// Weekly company numbers, read-only, for check-ins and the owner.
//   npm run kpis            → text summary
//   npm run kpis -- --json  → JSON
// Uses KPI_DATABASE_URL (a read-only database login; preferred), else DATABASE_URL,
// else the local embedded database in ./.data/pglite. Every query runs in a read-only session.
import fs from 'node:fs';
import path from 'node:path';
import { courseQuality } from '../lib/quality.mjs';

const url = process.env.KPI_DATABASE_URL || process.env.DATABASE_URL;
let query, close;
if (url) {
  const { default: pg } = await import('pg');
  const client = new pg.Client(postgresOptions(url));
  await client.connect();
  await client.query('SET default_transaction_read_only = on');
  query = (sql, params) => client.query(sql, params).then((r) => r.rows);
  close = () => client.end();
} else {
  const dir = path.join(process.cwd(), '.data/pglite');
  if (!fs.existsSync(dir)) {
    console.error('No database: set KPI_DATABASE_URL (read-only login) or run the app locally first.');
    process.exit(1);
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite(dir);
  query = (sql, params) => db.query(sql, params).then((r) => r.rows);
  close = () => db.close();
}

const one = async (sql) => Number(Object.values((await query(sql))[0] ?? { v: 0 })[0] ?? 0);
const k = {
  generated_at: new Date().toISOString(),
  users_total: await one('SELECT count(*)::int FROM users'),
  signups_7d: await one("SELECT count(*)::int FROM users WHERE created_at > now() - interval '7 days'"),
  signups_30d: await one("SELECT count(*)::int FROM users WHERE created_at > now() - interval '30 days'"),
  // Anyone who opened a lesson, not only quiz passers (lesson_progress holds completed lessons only).
  active_learners_7d: await one("SELECT count(DISTINCT user_id)::int FROM events WHERE name = 'lesson_view' AND user_id IS NOT NULL AND created_at > now() - interval '7 days'"),
  lessons_completed_7d: await one("SELECT count(*)::int FROM lesson_progress WHERE completed_at > now() - interval '7 days'"),
  paying_subscriptions: await one("SELECT count(*)::int FROM subscriptions WHERE status IN ('active','trialing','past_due')"),
  mrr_usd: (await one(`SELECT coalesce(sum(CASE WHEN interval = 'year' THEN amount_cents / 12.0 ELSE amount_cents END), 0)::float
                       FROM subscriptions WHERE status IN ('active','trialing','past_due')`)) / 100,
  founding_members: await one('SELECT count(*)::int FROM users WHERE founding_at IS NOT NULL'),
  certificates_30d: await one("SELECT count(*)::int FROM certificates WHERE issued_at > now() - interval '30 days' AND revoked_at IS NULL"),
  waitlist_total: await one('SELECT count(*)::int FROM waitlist'),
  ai_messages_30d: await one('SELECT coalesce(sum(messages),0)::int FROM ai_usage WHERE day > CURRENT_DATE - 30'),
  funnel_30d: Object.fromEntries(
    (await query(`SELECT name, count(DISTINCT coalesce(user_id::text, anon_id))::int AS n FROM events
                  WHERE created_at > now() - interval '30 days'
                    AND name IN ('signup','lesson_completed','paywall_view','checkout_started','subscription_started','certificate_issued','tutor_off_topic')
                  GROUP BY name`)).map((r) => [r.name, r.n]),
  ),
  // One row per campaign link, e.g. a creator's utm_campaign. "subscribed" counts people who ever started a paid plan.
  campaigns_90d: (await query(`SELECT u.utm->>'utm_source' AS source, u.utm->>'utm_medium' AS medium, u.utm->>'utm_campaign' AS campaign,
                    count(*)::int AS signups, count(*) FILTER (WHERE EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = u.id))::int AS subscribed
                  FROM users u WHERE u.created_at > now() - interval '90 days' AND u.utm->>'utm_campaign' IS NOT NULL
                  GROUP BY 1,2,3 ORDER BY subscribed DESC, signups DESC LIMIT 50`)),
  signup_sources_30d: Object.fromEntries(
    (await query(`SELECT coalesce(utm->>'utm_source', CASE WHEN referred_by IS NOT NULL THEN 'referral' ELSE 'direct/organic' END) AS src, count(*)::int AS n
                  FROM users WHERE created_at > now() - interval '30 days' GROUP BY 1 ORDER BY n DESC`)).map((r) => [r.src, r.n]),
  ),
};

// Course quality: completion, drop-off, quiz scores, most-missed questions, exam pass rate,
// ratings, new private comments and open problem reports (lib/quality.mjs).
const coursesDir = path.join(process.cwd(), 'content/courses');
const liveCourses = fs
  .readdirSync(coursesDir)
  .filter((d) => fs.existsSync(path.join(coursesDir, d, 'course.json')))
  .map((d) => JSON.parse(fs.readFileSync(path.join(coursesDir, d, 'course.json'), 'utf8')))
  .filter((c) => c.status === 'live');
k.quality = await courseQuality(query, liveCourses);
await close();

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(k, null, 2));
} else {
  const { quality, ...rest } = k;
  for (const [key, v] of Object.entries(rest)) console.log(`${key.padEnd(24)} ${typeof v === 'object' ? JSON.stringify(v) : v}`);
  const pct = (x) => (x == null ? '-' : `${Math.round(x * 100)}%`);
  console.log('\nCourse quality (learners · finished all · exam pass rate · rating · open reports)');
  for (const c of quality.courses) {
    if (!c.learners && !c.exam && !c.rating) continue;
    console.log(`  ${c.title}: ${c.learners} · ${c.finishedAllLessons} · ${c.exam ? `${pct(c.exam.passRate)} of ${c.exam.attempts}` : '-'} · ${c.rating ? `${c.rating.avg}★ (${c.rating.count}), ${pct(c.rating.recommendRate)} recommend` : '-'} · ${c.openReports}`);
    for (const m of c.mostMissed) console.log(`    most missed: ${pct(m.missRate)} of ${m.attempts} · ${m.prompt.slice(0, 90)}`);
  }
  console.log('\nWeakest lessons');
  for (const w of quality.weakestLessons) console.log(`  ${w.courseTitle} › ${w.lessonTitle}: ${w.flags.join('; ')}`);
  if (!quality.weakestLessons.length) console.log('  none flagged yet');
  console.log(`\nNew comments (7d): ${quality.newComments.length} · open problem reports: ${quality.openReports.length}`);
  for (const m of quality.newComments) console.log(`  [${m.kind}] ${m.course}${m.lesson ? '/' + m.lesson : ''} (${m.detail}): ${m.comment.replace(/\s+/g, ' ').slice(0, 200)}`);
  for (const r of quality.openReports) console.log(`  [report #${r.id}] ${r.course}/${r.lesson ?? 'exam'} ${r.target} ${r.ref} · ${r.category}${r.comment ? ': ' + r.comment.replace(/\s+/g, ' ').slice(0, 200) : ''}`);
}
