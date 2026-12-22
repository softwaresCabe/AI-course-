import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import { isDatabaseDisconnect, retryDatabaseDisconnect } from './database-disconnect.mjs';
import { migrate } from './migrate.mjs';
import { postgresOptions } from './postgres.mjs';
import fs from 'node:fs';
import path from 'node:path';

// One SQL code path everywhere:
//  - DATABASE_URL set → real Postgres (production: Fly Managed Postgres) via `pg`
//  - unset            → PGlite, an embedded Postgres persisted to ./.data/pglite (local dev / demos)

type Row = Record<string, unknown>;
interface Driver extends Connection {
  transaction<T>(work: (connection: Connection) => Promise<T>): Promise<T>;
}
interface Connection {
  query<T extends Row = Row>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

// Reads that are safe to repeat after a dropped connection. Locking reads only run inside transactions.
const READ = /^\s*select\b/i;

const globalForDb = globalThis as unknown as { __db?: Promise<Driver> };

async function init(): Promise<Driver> {
  let driver: Driver;
  if (process.env.DATABASE_URL) {
    const { Pool } = await import('pg');
    const pool = new Pool({
      ...postgresOptions(process.env.DATABASE_URL),
      max: 5,
      // Fail a stuck connect instead of hanging the request, and notice dead sockets.
      connectionTimeoutMillis: 10_000,
      keepAlive: true,
    });
    // pg removes failed idle clients, but an unhandled pool error can exit Node.
    pool.on('error', (error) => console.warn('[db] Idle connection lost', error));
    // A failed connect never reached the server, so it is always safe to try again.
    const connect = () => retryDatabaseDisconnect(() => pool.connect());
    driver = {
      async query(sql, params) {
        // Plain reads can be repeated. Writes run once: a disconnect after the server
        // received one leaves its outcome unknown (see track() for an idempotent write).
        if (READ.test(sql)) return retryDatabaseDisconnect(() => pool.query(sql, params)) as never;
        const client = await connect();
        try {
          const result = await client.query(sql, params);
          client.release();
          return result as never;
        } catch (error) {
          client.release(error as Error);
          throw error;
        }
      },
      async transaction(work) {
        const client = await connect();
        let broken: Error | undefined;
        try {
          await client.query('BEGIN');
          const result = await work(client);
          await client.query('COMMIT');
          return result;
        } catch (error) {
          // On a dead connection ROLLBACK fails too. Keep the original error and drop the client.
          await client.query('ROLLBACK').catch((rollbackError: Error) => { broken = rollbackError; });
          throw error;
        } finally {
          client.release(broken);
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
  await driver.transaction((connection) => migrate(connection, !!process.env.DATABASE_URL));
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
    // A disconnect can happen after the insert commits but before pg gets a reply.
    const params = [userId ?? null, anonId ?? null, name, JSON.stringify(props), randomUUID()];
    const insert = () => q(
      `INSERT INTO events (user_id, anon_id, name, props, write_id)
       VALUES ($1, $2, $3, $4, $5) ON CONFLICT (write_id) DO NOTHING`,
      params,
    );
    if (current.getStore()) await insert();
    else await retryDatabaseDisconnect(insert);
  } catch (e) {
    // Analytics never blocks a page. A database outage reports itself through the
    // page's own queries, so a lost event after retries is a warning, not a Sentry issue.
    if (isDatabaseDisconnect(e)) console.warn('[track] Event lost to a database disconnect', name, e);
    else console.error('[track]', name, e);
  }
}
