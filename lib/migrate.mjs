import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

// Caller supplies a single transaction. Serialize concurrent app starts on Postgres.
export async function migrate(connection, postgres) {
  const run = (sql, values) => connection.query(sql, values);
  if (postgres) await run('SELECT pg_advisory_xact_lock(98760452)');
  await run(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz DEFAULT now()
  )`);
  const dir = path.join(process.cwd(), 'db');
  const files = fs.readdirSync(path.join(dir, 'migrations')).filter(f => f.endsWith('.sql')).sort();
  for (const version of ['schema.sql', ...files.map(f => 'migrations/' + f)]) {
    const sql = fs.readFileSync(path.join(dir, version), 'utf8').replaceAll('\r\n', '\n');
    const digest = createHash('sha256').update(sql).digest('hex');
    const prior = (await run('SELECT checksum FROM schema_migrations WHERE version=$1', [version])).rows[0];
    if (prior) {
      if (prior.checksum !== digest) throw new Error('Changed migration: ' + version);
      continue;
    }
    if (postgres) await run(sql);
    else await connection.exec(sql);
    await run('INSERT INTO schema_migrations(version,checksum) VALUES ($1,$2)', [version, digest]);
  }
}
