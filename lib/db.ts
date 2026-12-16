import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';
import { postgresOptions } from './postgres.mjs';
import fs from 'node:fs';
import path from 'node:path';

// One SQL code path everywhere:
//  - DATABASE_URL set → real Postgres (Neon/Supabase/RDS…) via `pg`
//  - unset            → PGlite, an embedded Postgres persisted to ./.data/pglite (local dev / demos)

type Row = Record<string, unknown>;
interface Driver extends Connection {
  transaction<T>(work: (connection: Connection) => Promise<T>): Promise<T>;
}
interface Connection {
  query<T extends Row = Row>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

const globalForDb = globalThis as unknown as { __db?: Promise<Driver> };

async function init(): Promise<Driver> {
  let driver: Driver;
  if (process.env.DATABASE_URL) {
    const { Pool } = await import('pg');
    const pool = new Pool({
      ...postgresOptions(process.env.DATABASE_URL),
      max: 5,
    });
    driver = {
      query: (sql, params) => pool.query(sql, params) as never,
      async transaction(work) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const result = await work(client);
          await client.query('COMMIT');
          return result;
        } catch (error) {
          await client.query('ROLLBACK');
          throw error;
        } finally {
          client.release();
        }
      },
    };
  } else {
    // On a real host, never fall back silently to a local database that would lose data.
    if (process.env.NODE_ENV === 'production' || process.env.FLY_APP_NAME) throw new Error('DATABASE_URL required in production');
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = process.env.VERCEL ? undefined : path.join(process.cwd(), '.data/pglite');
    if (dir) fs.mkdirSync(dir, { recursive: true });
    const pg = new PGlite(dir);
    driver = {
      query: (sql, params) => pg.query(sql, params) as never,
      transaction: (work) => pg.transaction((tx) => work(tx)),
    };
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

// Keep q/q1 on one connection throughout the awaited callback.
const current = new AsyncLocalStorage<Connection>();
export async function transaction<T>(work: () => Promise<T>): Promise<T> {
  if (current.getStore()) return work();
  return (await db()).transaction((connection) => current.run(connection, work));
}

export async function q<T extends Row = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  const d = current.getStore() ?? await db();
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
