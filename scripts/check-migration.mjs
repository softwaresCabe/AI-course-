// Rehearse the upgrade in an isolated transaction using the deployed baseline.
// Run from project root with DATABASE_URL. No customer tables are read or changed.
import pg from 'pg';
import { postgresOptions } from '../lib/postgres.mjs';
import { migrate } from '../lib/migrate.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const client = new pg.Client(postgresOptions(process.env.DATABASE_URL));
await client.connect();
try {
  await client.query('BEGIN');
  await client.query("SET LOCAL lock_timeout='3s'");
  await client.query('CREATE SCHEMA wrenstep_migration_check');
  await client.query('SET LOCAL search_path TO wrenstep_migration_check');
  await client.query(fs.readFileSync('db/schema.sql','utf8'));
  await client.query("INSERT INTO users(email) VALUES ('test@example.com')");
  await migrate(client, true);
  await migrate(client, true);
  assert.equal((await client.query('SELECT session_version FROM users')).rows[0].session_version, 0);
  await client.query('SELECT 1 FROM assessment_requests, referral_rewards, revoked_sessions LIMIT 0');
  console.log('Upgrade and repeat run passed');
} finally {
  await client.query('ROLLBACK');
  await client.end();
}
