# Hosting runbook (Fly.io + Neon + Resend)

Decided 2026-12-15: Wrenstep runs on **Fly.io**, on the same Fly account as Kevin's other project, with a **Neon Free** Postgres database and **Resend** free tier for email. Do not touch the other project's Fly apps.

Expected cost: roughly $7 to $14/month for one or two `shared-cpu-1x` 1 GB machines (Fly pricing, Oct 2026: $6.70/mo for 1 GB, $0.02/GB egress in North America). Neon and Resend start free.

Files: `Dockerfile`, `fly.toml`, `.dockerignore`, `.github/workflows/deploy.yml`, and `/api/health`, which touches no database so health checks don't keep Neon awake.

## One-time setup (owner, about 45 minutes)

Run the commands from the local clone after `git pull`.

1. **Neon:** create a project on the Free plan in **AWS US West (Oregon)**, close to Fly's `sjc`. Copy the connection string (with `sslmode=require`).
2. **Resend:** add the domain `wrenstep.com`, put the DNS records it shows into Squarespace (Domains > DNS), and wait for "Verified". Create an API key. **Sign-in is by emailed link, so nobody can log in until this is done.**
3. **Anthropic:** create a production API key and set a monthly spend limit in the Console.
4. **Stripe:** in live mode, create a second restricted key for the app with Write on Customers, Checkout Sessions, Subscriptions, Invoices and Customer portal, and Read on Prices, Products and Coupons. The first live purchase confirms the permissions are enough.
5. **Fly app:** run `fly apps create wrenstep`. If the name is taken, pick another name and change `app =` in `fly.toml`.
6. **Secrets:** make a git-ignored file named `.env.fly.local` (every `.env*.local` file is ignored) with one `NAME=value` line per secret, then run `fly secrets import < .env.fly.local`. The secrets are:
   ```
   DATABASE_URL=            # Neon
   SESSION_SECRET=          # openssl rand -base64 32
   ADMIN_EMAILS=
   SUPPORT_EMAIL=
   EMAIL_FROM=Wrenstep <hello@wrenstep.com>
   RESEND_API_KEY=
   ANTHROPIC_API_KEY=
   STRIPE_SECRET_KEY=       # the app's restricted live key from step 4
   STRIPE_PRICE_PRO_MONTHLY=price_1Un222A2GXK7PvEUfVF9ky8F
   STRIPE_PRICE_PRO_ANNUAL=price_1Un222A2GXK7PvEUZ9l8v5NH
   STRIPE_PRICE_TEAMS_ANNUAL=price_1Un222A2GXK7PvEUNHgAse7C
   STRIPE_COUPON_FOUNDING=wrenstep_founding_149
   STRIPE_PORTAL_CONFIGURATION=bpc_1Un223A2GXK7PvEUNsgbQOvG
   STRIPE_PORTAL_CONFIGURATION_TEAMS=bpc_1Un223A2GXK7PvEUJ0ccEDFf
   ```
   **Never set `DEV_FAKE_BILLING`**, because it gives out plans without payment. Public values (`NEXT_PUBLIC_*`) belong in `fly.toml` under `[build.args]`, not in secrets, because they are baked in at build time.
7. **First deploy:** run `fly deploy`. Then check that `https://wrenstep.fly.dev/api/health` returns `{"ok":true}` and that the home page loads. If `DATABASE_URL` is missing, every page that uses the database fails with a clear error instead of quietly using a throwaway database.
8. **Domain:** run `fly certs add wrenstep.com` and `fly certs add www.wrenstep.com`. Put the records Fly prints into Squarespace DNS: A and AAAA records for `@`, and a CNAME for `www`. Delete Squarespace's own website records, which serve the "Coming Soon" page, and keep the Resend records. Run `fly certs show wrenstep.com` until the certificate is issued.
9. **Stripe webhook:** once `https://wrenstep.com` loads, run `node --env-file=.env.live.local scripts/stripe-setup.mjs --live --webhook-url https://wrenstep.com/api/stripe/webhook`. It prints the signing secret once. Then run `fly secrets set STRIPE_WEBHOOK_SECRET=whsec_...`; setting a secret restarts the app.
10. **Auto-deploy:** run `fly tokens create deploy -a wrenstep`, then add the token as the GitHub repo secret `FLY_API_TOKEN` (Settings > Secrets and variables > Actions). From then on, every merge to `main` deploys after CI passes.
11. **Smoke test:** sign in with an emailed link, open a lesson, buy Pro monthly with a real card, cancel from the dashboard, then refund the charge in Stripe.

## Operating

- Logs: `fly logs`. Status: `fly status`. Errors also go to Sentry (`cabesoftwares/wrenstep`).
- Scale up: `fly scale count 2` (a second machine), or `fly scale memory 2048`.
- Roll back: `fly releases`, then `fly deploy --image <previous image>`.
- Neon Free gives 100 compute-hours a month and 1 GB of storage, and its compute sleeps when idle. Move to Neon Launch (pay as you go) once traffic keeps it awake most of the day or you need restores older than 6 hours.
