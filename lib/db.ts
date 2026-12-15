import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

// One SQL code path everywhere:
//  - DATABASE_URL set → real Postgres (Neon/Supabase/RDS…) via `pg`
//  - unset            → PGlite, an embedded Postgres persisted to ./.data/pglite (local dev / demos)

type Row = Record<string, unknown>;
interface Driver {
  query<T extends Row = Row>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

const globalForDb = globalThis as unknown as { __db?: Promise<Driver> };

async function init(): Promise<Driver> {
  let driver: Driver;
  if (process.env.DATABASE_URL) {
    const { Pool } = await import('pg');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      ssl: /sslmode=require|neon\.tech|supabase/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined,
    });
    driver = { query: (sql, params) => pool.query(sql, params as unknown[]) as never };
  } else {
    // On a real host, never fall back silently to a local database that would lose data.
    if (process.env.FLY_APP_NAME) throw new Error('[db] DATABASE_URL is not set. Set it with `fly secrets set DATABASE_URL=...`.');
    if (process.env.VERCEL) console.warn('[db] DATABASE_URL is not set — using ephemeral embedded Postgres. Set DATABASE_URL in production.');
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = process.env.VERCEL ? undefined : path.join(process.cwd(), '.data/pglite');
    if (dir) fs.mkdirSync(dir, { recursive: true });
    const pg = new PGlite(dir);
    driver = { query: (sql, params) => pg.query(sql, params as unknown[]) as never };
  }
  const schema = fs.readFileSync(path.join(process.cwd(), 'db/schema.sql'), 'utf8');
  if (process.env.DATABASE_URL) {
    await driver.query(schema);
  } else {
    // PGlite's query() runs one statement at a time.
    for (const stmt of schema.split(/;\s*\n/).map((s) => s.replace(/--.*$/gm, '').trim()).filter(Boolean)) await driver.query(stmt);
  }
  return driver;
}

export function db(): Promise<Driver> {
  if (!globalForDb.__db) globalForDb.__db = init().catch((e) => {
    globalForDb.__db = undefined;
    throw e;
  });
  return globalForDb.__db;
}

export async function q<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  const d = await db();
  return (await d.query<T>(sql, params)).rows;
}
export async function q1<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<T | undefined> {
  return (await q<T>(sql, params))[0];
}

export async function track(name: string, props: Record<string, unknown> = {}, userId?: string | null, anonId?: string | null) {
  try {
    await q('INSERT INTO events (user_id, anon_id, name, props) VALUES ($1, $2, $3, $4)', [userId ?? null, anonId ?? null, name, JSON.stringify(props)]);
  } catch (e) {
    console.error('[track]', name, e);
  }
}
