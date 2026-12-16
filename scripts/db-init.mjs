#!/usr/bin/env node
import { postgresOptions } from '../lib/postgres.mjs';
// Applies db/schema.sql to DATABASE_URL (idempotent). The app also does this automatically on first use.
import { migrate } from '../lib/migrate.mjs';
import pg from 'pg';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. (Locally the app uses an embedded database and needs no setup.)');
  process.exit(1);
}
const client = new pg.Client(postgresOptions(process.env.DATABASE_URL));
await client.connect();
try {
  await client.query('BEGIN');
  await migrate(client, true);
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.end();
}
console.log('Schema applied.');
