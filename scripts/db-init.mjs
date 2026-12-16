#!/usr/bin/env node
import { postgresOptions } from '../lib/postgres.mjs';
// Applies db/schema.sql to DATABASE_URL (idempotent). The app also does this automatically on first use.
import fs from 'node:fs';
import pg from 'pg';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. (Locally the app uses an embedded database and needs no setup.)');
  process.exit(1);
}
const client = new pg.Client(postgresOptions(process.env.DATABASE_URL));
await client.connect();
await client.query(fs.readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
await client.end();
console.log('Schema applied.');
