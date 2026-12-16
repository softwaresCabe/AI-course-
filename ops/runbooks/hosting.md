# Hosting runbook (Fly.io + Fly Managed Postgres + Resend)

Decided 2026-12-15: Wrenstep runs on **Fly.io**, on the same Fly account as Kevin's other project, with **Fly Managed Postgres** (Developer plan) and **Resend** free tier for email. Do not touch the other project's Fly apps or databases.

**Status (2026-12-15):** live at `https://wrenstep.fly.dev`. Steps 1 to 7 and 10 are done. Still to do: the Squarespace DNS change (step 8), the Stripe webhook (step 9, do it before step 8) and the smoke test (step 11). Emailed sign-in links point to `wrenstep.com`, so sign-in does not work until step 8 is done.

Expected cost: about $11/month to start: one `shared-cpu-1x` 1 GB machine (Fly lists $6.70/month in its cheapest regions; `sjc` may be slightly more) plus $4/month for the database. A second machine adds about $7. Outbound traffic is $0.02/GB in North America. Resend starts free.

Files: `Dockerfile`, `fly.toml`, `.dockerignore`, `.github/workflows/deploy.yml`, and `/api/health`, which touches no database, so a database problem doesn't take the app machine out of service.

## One-time setup (owner, about 45 minutes)

Run the commands from the local clone after `git pull`.

1. **Database (done 2026-12-15):** Managed Postgres cluster `wrenstep-db`, id `q49ypo43p8p017ln`, in `sjc`. Created with `fly mpg create --name wrenstep-db --org personal --region sjc --plan dev-256`, then `fly mpg attach q49ypo43p8p017ln --app wrenstep` and `fly secrets deploy -a wrenstep`. Attach only stages `DATABASE_URL`, so the last command is needed. Both `create` and `attach` print the password. The app creates its tables on first use.
2. **Resend:** add the domain `wrenstep.com`, put the DNS records it shows into Squarespace (Domains > DNS), and wait for "Verified". Create an API key. **Sign-in is by emailed link, so nobody can log in until this is done.**
3. **Anthropic:** create a production API key and set a monthly spend limit in the Console.
4. **Stripe:** in live mode, create a second restricted key for the app with Write on Customers, Checkout Sessions, Subscriptions, Invoices and Customer portal, and Read on Prices, Products and Coupons. The first live purchase confirms the permissions are enough.
5. **Fly app:** run `fly apps create wrenstep`. If the name is taken, pick another name and change `app =` in `fly.toml`.
6. **Secrets:** make a git-ignored file named `.env.fly.local` (every `.env*.local` file is ignored) with one `NAME=value` line per secret, then run `fly secrets import < .env.fly.local`. The secrets are:
   ```
   DATABASE_URL=            # done: set by `fly mpg attach` in step 1; leave it out of the file
   SESSION_SECRET=          # done (openssl rand -base64 32); changing it signs everyone out
   ADMIN_EMAILS=            # done
   SUPPORT_EMAIL=           # done
   EMAIL_FROM=Wrenstep <hello@wrenstep.com>
   RESEND_API_KEY=          # done
   ANTHROPIC_API_KEY=       # done
   STRIPE_SECRET_KEY=       # done: the app's restricted live key from step 4
   STRIPE_PRICE_PRO_MONTHLY=price_1Un222A2GXK7PvEUfVF9ky8F
   STRIPE_PRICE_PRO_ANNUAL=price_1Un222A2GXK7PvEUZ9l8v5NH
   STRIPE_PRICE_TEAMS_ANNUAL=price_1Un222A2GXK7PvEUNHgAse7C
   STRIPE_COUPON_FOUNDING=wrenstep_founding_149
   STRIPE_PORTAL_CONFIGURATION=bpc_1Un223A2GXK7PvEUNsgbQOvG
   STRIPE_PORTAL_CONFIGURATION_TEAMS=bpc_1Un223A2GXK7PvEUJ0ccEDFf
   ```
   **Never set `DEV_FAKE_BILLING`**, because it gives out plans without payment. Public values (`NEXT_PUBLIC_*`) belong in `fly.toml` under `[build.args]`, not in secrets, because they are baked in at build time.
7. **First deploy:** run `fly deploy --ha=false` (one machine; plain `fly deploy` creates two the first time). Then check that `https://wrenstep.fly.dev/api/health` returns `{"ok":true}` and that the home page loads. If `DATABASE_URL` is missing, every page that uses the database fails with a clear error instead of quietly using a throwaway database.
8. **Domain:** both names are registered with Fly (`fly certs add`, done 2026-12-15). In Squarespace DNS (Domains > DNS), delete the four website A records for `@` and the `www` CNAME to `ext-sq.squarespace.com`. Add, for both `@` and `www`: A `66.241.125.30` and AAAA `2a09:8280:1::257:ac0e:0`. Keep the Resend and `_dmarc` records. Run `fly certs check wrenstep.com` until the certificate is issued. This replaces the "Coming Soon" page with the real site, so fill in the legal page placeholders first.
9. **Stripe webhook:** before the domain goes live (otherwise someone could pay and not get Pro), run `node --env-file=.env.live.local scripts/stripe-setup.mjs --live --webhook-url https://wrenstep.com/api/stripe/webhook`. It prints the signing secret once. Then run `fly secrets set STRIPE_WEBHOOK_SECRET=whsec_...`; setting a secret restarts the app.
10. **Auto-deploy (done 2026-12-15):** the GitHub repo secret `FLY_API_TOKEN` holds a deploy token for this app only (`fly tokens create deploy -a wrenstep`). Every merge to `main` deploys after CI passes. To replace the token, create a new one, update the secret, then revoke the old one with `fly tokens revoke`.
11. **Sentry source maps (optional, recommended):** in Sentry, create an organization auth token for `cabesoftwares` (Settings > Developer Settings > Organization Tokens; it only has release and source-map scopes). Save it as the GitHub repo secret `SENTRY_AUTH_TOKEN`, not a Fly secret: it is only needed while the image builds. Each deploy then uploads source maps and tags errors with the git commit as the release. Without it, deploys still work, but browser stack traces are minified.
12. **Smoke test:** sign in with an emailed link, open a lesson, buy Pro monthly with a real card, cancel from the dashboard, then refund the charge in Stripe.

## Operating

- Logs: `fly logs`. Status: `fly status`. Errors also go to Sentry (`cabesoftwares/wrenstep`): crashes, and every server `console.error` (so log real failures with `console.error` and expected noise with `console.warn`). Browser events go through a same-origin tunnel so ad blockers don't drop them.
- Sentry alerts email Kevin for high-priority issues and for any new issue in production, and a Sentry uptime monitor checks `https://wrenstep.com/api/health` every 5 minutes.
- Scale up: `fly scale count 2` (a second machine), or `fly scale memory 2048`.
- Roll back: `fly releases`, then `fly deploy --image <previous image>`.
- Database: `fly mpg status q49ypo43p8p017ln`; SQL prompt: `fly mpg connect q49ypo43p8p017ln`. It is reachable only from Fly's private network, so use `fly mpg proxy` to reach it from a laptop.
- Backups: `fly mpg backup list q49ypo43p8p017ln`. `fly mpg restore` restores into a **new** cluster, which then has to be attached. Fly does not say how long Developer-plan backups are kept, so check the list before relying on an old one.
- Database limits (Developer plan): 256 MB memory, up to 5 GB storage (1 GB provisioned), 20 connections, no Fly support. Each app machine opens up to 5 connections. The next plan is $38/month; compare it with a self-run Postgres before upgrading.
