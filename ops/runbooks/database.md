# Database runbook (self-run Fly Postgres + Tigris backups)

Decided 2026-12-22: Wrenstep's database moves from Fly Managed Postgres (`wrenstep-db`, Developer plan, which pauses when idle) to a **self-run Postgres on Fly** (`fly pg create`, app `wrenstep-pg`), the same design ForkLine uses. Owner approved about $4/month.

| Piece | What | Cost (approx.) |
|---|---|---|
| `wrenstep-pg` | One Postgres 17 machine, `shared-cpu-1x` 512 MB, 1 GB volume, `sjc` | ~$3.30 + $0.15 |
| Volume snapshots | Daily, kept 30 days | free under 10 GB |
| `wrenstep-backup` | Scheduled machine: hourly `pg_dump` to Tigris bucket `wrenstep-backups`, keeps 7 days | pennies |

Recovery tiers: the hourly dump loses up to an hour, a daily snapshot up to a day. A second Postgres machine (failover replica) adds about $3.50/month and can come later.

**We own the upkeep:** Postgres image updates (`fly image update -a wrenstep-pg`, monthly), disk space (`fly volumes list -a wrenstep-pg`; extend before 80%), a restore test once a month, and the backup heartbeat alert.

Files: `ops/backup/` (Dockerfile, `backup.sh`, `fly.toml`). The app accepts `sslmode=disable` only for Fly private hosts (`*.flycast`, `*.internal`) and localhost (`lib/postgres.mjs`); every other host is forced to `verify-full`.

Run everything from the repo root on the owner's Mac (`~/Developer/AI-course-`). Never paste passwords or connection strings into chat or the repo.

## 1. Create the database (done 2026-12-22)

Created: app `wrenstep-pg`, machine `7812327f367e78`, volume `vol_vzgkn08zy9j8neqr` (1 GB, sjc, snapshots kept 30 days), Postgres 17.11. Backup app `wrenstep-backup`, scheduled machine `80574df6e43418`, bucket `wrenstep-backups`. All credentials were written to `~/.config/wrenstep/db-credentials.env` on the owner's Mac (outside the repo, owner-only); move them to the password manager and delete the file.

```bash
fly pg create --name wrenstep-pg --org personal --region sjc \
  --initial-cluster-size 1 --vm-size shared-cpu-1x --vm-memory 512 --volume-size 1 \
  --image-ref flyio/postgres-flex:17
```

Answer **No** if asked to scale to zero (that would bring back the idle pauses). It prints the `postgres` superuser password once: save it in the password manager.

Create the app's database and login (`fly pg connect -a wrenstep-pg`):

```sql
CREATE ROLE wrenstep LOGIN PASSWORD '<new password>';
CREATE DATABASE wrenstep OWNER wrenstep;
-- read-only login for `npm run kpis` (KPI_DATABASE_URL)
CREATE ROLE wrenstep_readonly LOGIN PASSWORD '<another password>';
GRANT pg_read_all_data TO wrenstep_readonly;
```

The app's URL is `postgres://wrenstep:<pw>@wrenstep-pg.flycast:5432/wrenstep?sslmode=disable`. Fly's private network encrypts the traffic, and postgres-flex has no verifiable certificate.

Snapshots: `fly volumes list -a wrenstep-pg`, then `fly volumes update <vol_id> -a wrenstep-pg --snapshot-retention 30`.

## 2. Hourly backups to Tigris

```bash
fly apps create wrenstep-backup --org personal
fly storage create -a wrenstep-backup -n wrenstep-backups
```

`fly storage create` sets `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_ENDPOINT_URL_S3` and `BUCKET_NAME` as secrets on `wrenstep-backup` and prints them once. **Save the keys, endpoint and bucket name in the password manager**: Fly secrets can't be read back, and a restore needs them when Fly may be the thing that is broken.

```bash
fly secrets set -a wrenstep-backup DATABASE_URL='postgres://wrenstep:<pw>@wrenstep-pg.flycast:5432/wrenstep?sslmode=disable'
fly deploy ops/backup --build-only --push --image-label backup-latest
fly machine run registry.fly.io/wrenstep-backup:backup-latest \
  --app wrenstep-backup --region sjc --schedule hourly --vm-memory 512 --restart no
```

Pass `ops/backup` as the positional directory (not `--config`), so the build context is that folder.

Dead-man's switch (free): create an hourly check with 30 min grace on healthchecks.io, then `fly secrets set -a wrenstep-backup BACKUP_HEARTBEAT_URL=https://hc-ping.com/<uuid>`.

Force one run to check it: `fly machine run registry.fly.io/wrenstep-backup:backup-latest --app wrenstep-backup --region sjc --rm --restart no`, then `fly logs -a wrenstep-backup --no-tail | tail -20`. A good run ends with `Uploaded s3://wrenstep-backups/hourly/...` and `Backup complete.` Against an empty database the dump is under 1 KB and the script fails it on purpose, so run the first backup only after data is in.

Local access to the bucket (needed for restores):

```bash
aws configure set aws_access_key_id     '<key id>'  --profile wrenstep-backups
aws configure set aws_secret_access_key '<secret>'  --profile wrenstep-backups
aws configure set region auto                       --profile wrenstep-backups
aws configure set endpoint_url https://fly.storage.tigris.dev --profile wrenstep-backups
aws s3 ls s3://wrenstep-backups/hourly/ --profile wrenstep-backups
```

## 3. Copy the data (rehearsal, no downtime)

Needs `pg_dump`/`pg_restore` 17 or newer on the Mac (`brew install postgresql@17`). Check the old server's version first; the new server must be the same major version (2026-12-22: old 17.12, new 17.11).

The managed Developer-plan cluster **pauses when idle**: run a query against it (retry until it answers) before starting, and especially before a cutover. Its login comes from `fly mpg status q49ypo43p8p017ln --json`, so the live app's secrets are not needed.

**Fly Managed Postgres dumps do not restore as-is** into plain Postgres. The schema carries an internal per-column setting (`pg_attver`, about 130 lines) that plain Postgres rejects, plus two managed-only extensions (`pg_stat_monitor`, `pgaudit`). So restore through a SQL script with those removed; no data lines are touched.

```bash
fly mpg proxy q49ypo43p8p017ln            # terminal 1: old DB; note the local port it prints
fly proxy 15433:5432 -a wrenstep-pg       # terminal 2: new DB on localhost:15433
OLD='postgres://<user>:<pw>@localhost:<port>/<db>?sslmode=disable'   # from the old DATABASE_URL
NEW='postgres://wrenstep:<pw>@localhost:15433/wrenstep?sslmode=disable'
psql "$OLD" -Atc 'show server_version'
pg_dump --format=custom --no-owner --no-acl --file /tmp/wrenstep-copy.dump "$OLD"
pg_restore --no-owner --no-acl --file /tmp/wrenstep-copy.sql /tmp/wrenstep-copy.dump
grep -v 'pg_attver' /tmp/wrenstep-copy.sql \
  | grep -vE 'EXTENSION (IF NOT EXISTS )?"?(pg_stat_monitor|pgaudit)' \
  > /tmp/wrenstep-copy.clean.sql
diff <(grep -c '' /tmp/wrenstep-copy.sql) <(grep -c '' /tmp/wrenstep-copy.clean.sql)   # expect ~130-odd fewer lines, nothing else
psql "$NEW" -v ON_ERROR_STOP=1 --single-transaction -f /tmp/wrenstep-copy.clean.sql
```

The new database must be empty for this. For the cutover, recreate it first (as the `postgres` superuser on `wrenstep-pg`): `DROP DATABASE wrenstep; CREATE DATABASE wrenstep OWNER wrenstep;`.

Then compare exact row counts for every table on both sides; they must match. Check the `schema_migrations` rows match too. Delete `/tmp/wrenstep-copy.*` afterwards (they hold learner data).

**Rehearsal 2026-12-22:** all 20 tables matched on row count and checksum, as did index, constraint and sequence counts. The rehearsal copy is a snapshot and does not follow new activity, so the cutover copies again.

## 4. Cutover (owner approval required; about 3 minutes of downtime)

The code change in `lib/postgres.mjs` must be deployed first, or the app will refuse `sslmode=disable`.

```bash
# wake the old database first (see step 3)
fly scale count 0 -a wrenstep --yes        # stop writes (site down)
# recreate the empty wrenstep database, repeat the dump + cleaned restore from step 3, and the row-count check
fly secrets set -a wrenstep DATABASE_URL='postgres://wrenstep:<pw>@wrenstep-pg.flycast:5432/wrenstep?sslmode=disable'
fly scale count 1 -a wrenstep --yes
curl -fsS https://wrenstep.com/api/health
```

Then sign in, open a lesson, and check `/admin`. Watch Sentry for an hour.

Rollback: `fly secrets set -a wrenstep DATABASE_URL=<old managed URL>` (the old cluster is untouched). Writes made after cutover would be lost, so roll back quickly or not at all.

Keep `wrenstep-db` (the managed cluster) for a week, then destroy it with `fly mpg destroy q49ypo43p8p017ln` (owner approval; this cannot be undone).

## Restore

| Situation | Path |
|---|---|
| Bad migration, bad delete. Database healthy. | **A**: restore a dump into it |
| Machine or volume gone | **B**: new volume from the newest snapshot, then overlay the newest dump |

**A.** Take a fresh dump first (force a backup run). Then:

```bash
aws s3 cp "s3://wrenstep-backups/hourly/<file>.dump" . --profile wrenstep-backups
fly proxy 15433:5432 -a wrenstep-pg
pg_restore --clean --if-exists --no-owner --no-acl \
  --dbname 'postgres://wrenstep:<pw>@localhost:15433/wrenstep?sslmode=disable' <file>.dump
```

**B.** `fly volumes snapshots list <vol_id> -a wrenstep-pg`, `fly volumes create pg_data -a wrenstep-pg --snapshot-id <vs_...> --region sjc --size 1`, `fly machine clone <old machine> -a wrenstep-pg --attach-volume <new vol>:/data`, then Path A with the newest dump.

**Monthly restore test:** restore the newest dump into a local scratch database (`createdb wrenstep_drill`), compare a few row counts with production, drop it. Record the date in `ops/log.md`.
