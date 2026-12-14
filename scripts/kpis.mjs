#!/usr/bin/env node
// Weekly company numbers, read-only, for check-ins and the owner.
//   npm run kpis            → text summary
//   npm run kpis -- --json  → JSON
// Uses KPI_DATABASE_URL (a read-only database login; preferred), else DATABASE_URL,
// else the local embedded database in ./.data/pglite. Every query runs in a read-only session.
import fs from 'node:fs';
import path from 'node:path';

const url = process.env.KPI_DATABASE_URL || process.env.DATABASE_URL;
let query, close;
if (url) {
  const { default: pg } = await import('pg');
  const client = new pg.Client({ connectionString: url, ssl: /sslmode=require|neon\.tech|supabase/.test(url) ? { rejectUnauthorized: false } : undefined });
  await client.connect();
  await client.query('SET default_transaction_read_only = on');
  query = (sql) => client.query(sql).then((r) => r.rows);
  close = () => client.end();
} else {
  const dir = path.join(process.cwd(), '.data/pglite');
  if (!fs.existsSync(dir)) {
    console.error('No database: set KPI_DATABASE_URL (read-only login) or run the app locally first.');
    process.exit(1);
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite(dir);
  query = (sql) => db.query(sql).then((r) => r.rows);
  close = () => db.close();
}

const one = async (sql) => Number(Object.values((await query(sql))[0] ?? { v: 0 })[0] ?? 0);
const k = {
  generated_at: new Date().toISOString(),
  users_total: await one('SELECT count(*)::int FROM users'),
  signups_7d: await one("SELECT count(*)::int FROM users WHERE created_at > now() - interval '7 days'"),
  signups_30d: await one("SELECT count(*)::int FROM users WHERE created_at > now() - interval '30 days'"),
  active_learners_7d: await one("SELECT count(DISTINCT user_id)::int FROM lesson_progress WHERE completed_at > now() - interval '7 days'"),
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
  signup_sources_30d: Object.fromEntries(
    (await query(`SELECT coalesce(utm->>'utm_source', CASE WHEN referred_by IS NOT NULL THEN 'referral' ELSE 'direct/organic' END) AS src, count(*)::int AS n
                  FROM users WHERE created_at > now() - interval '30 days' GROUP BY 1 ORDER BY n DESC`)).map((r) => [r.src, r.n]),
  ),
};
await close();

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(k, null, 2));
} else {
  for (const [key, v] of Object.entries(k)) console.log(`${key.padEnd(24)} ${typeof v === 'object' ? JSON.stringify(v) : v}`);
}
