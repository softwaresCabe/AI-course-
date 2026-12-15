# Access setup: step by step

What the owner sets up so Claude can run Wrenstep, in order. Each step says what it unlocks. **Never paste a password, key or token into a chat.** Keys go in through the secure form Claude opens, or in the environment's settings.

## Stage A: start the weekly flow (now, about 15 minutes)

These are enough for the pre-launch schedule (Monday check-in, Wednesday build, Friday growth batch).

1. **Done (2026-12-13).** ~~Merge the work into `main`.~~ Scheduled runs start from the default branch, so they only see this work once it is merged. Claude can open the pull request; the owner merges it on GitHub.
2. **Pick the check-in time.** Tell Claude your time zone and when you want the Monday check-in (for example, Monday 8:00 am).
3. **Done (2026-12-14).** **Turn on notifications** for the Claude app on your phone. Each run finishes with a push notification, and the check-in arrives that way. You answer in that run's conversation.
4. **Use the "AI-course-" cloud environment for company work.** It already has this repository. Claude creates the scheduled runs there. **Each scheduled run also needs the repository added as a source** on its page at claude.ai/code/routines; without it the run can read but not push or open pull requests (found 2026-12-14). When you start a company session yourself, pick that environment from the environment menu in the session's title bar.
5. **Permission prompts.** An unattended run can stall if it stops to ask permission. Two options, your choice:
   - Choose **Auto** in the mode dropdown next to the prompt box, where your organization offers it.
   - Or add allow rules for routine commands (install, build, checks, git) to `permissions.allow` in the repo's `.claude/settings.json` and commit it.
   - **Done (2026-12-14):** the owner approved, and `.claude/settings.json` now allows the routine commands. It denies force pushes, pushes to `main`, `rm -rf`, `npm publish` and reading `.env` files. Choosing Auto as well is still fine.

## Stage B: before posting starts (pre-launch audience building, about 1–2 hours)

6. **Domain done (2026-12-14):** wrenstep.com at Squarespace Domains. **Domain and company mailbox.** Buy the domain once the name is cleared (trademark check in `company/founder-checklist.md`). Create a Google Workspace mailbox on it, such as `hello@` (and `support@` as an alias). Use a company account, not your personal one.
7. **Connect company tools to Claude** at claude.ai/customize/connectors, signed in with the company account:
   - **Gmail**: support inbox triage and drafts, and owner check-ins by email if you prefer.
   - **Google Calendar** (optional): booking B2B calls.
   - **Google Drive** (optional): if you'd rather read reports there than in GitHub.
   - Then add the connector to each scheduled run that needs it on the run's page at claude.ai/code/routines (the scheduled runs currently have no connectors attached).
   - Don't add personal accounts here for company use. Your brokerage and market-data connectors will not be attached to company runs.
8. **Social accounts.** Create the handles in `marketing/social-playbook.md` (start with TikTok, Instagram, YouTube Shorts, LinkedIn page, X). Turn on two-factor sign-in. You keep the passwords.
9. **A scheduling tool** (for example Buffer) connected to those accounts. You approve the weekly batch on Monday and it posts daily. How Claude fills the queue:
   - **Best:** the tool has a claude.ai connector. Connect it in step 7.
   - **Next:** it has an API. Claude asks for a key through the secure form.
   - **Fallback:** Claude prepares the queue files and you paste them in, about 10 minutes a week.
10. **Teacher voices** (optional now): an ElevenLabs account and API key. Claude asks for it with the secure form when it's time to generate the audio.

## Stage C: launch (hosting, last)

11. **Stripe.** Create the account, products and prices (`company/founder-checklist.md` Phase 4). Then give Claude a **restricted key** through the secure form, with read-only access to customers, subscriptions, charges, invoices and disputes. The "AI-course-" environment already allows Stripe's API. Refund permission can be added later, once you decide to allow in-policy refunds.
12. **Hosting:** Fly.io (decided 2026-12-15), a Postgres database (Neon), Resend for email, analytics (Plausible), following `ops/runbooks/hosting.md`. The product's own keys (including the Anthropic API key the tutor uses) go into Fly secrets, not into Claude's environment.
13. **Done (2026-12-14): error monitoring.** Sentry project `cabesoftwares/wrenstep` (Next.js) created; the app reports to it when `NEXT_PUBLIC_SENTRY_DSN` is set (it is in `.env.example`). Claude reads issues through the Sentry connector. It is set in `fly.toml` build args.
14. **Read-only metrics.** `npm run kpis` prints the weekly numbers (signups, active learners, subscriptions, MRR, Founding members, certificates, funnel, sources) in a read-only database session. At hosting, create a **read-only** Neon role and put its connection string as `KPI_DATABASE_URL` in the "AI-course-" cloud environment's settings (never in the repo or chat). In Neon's SQL editor, as the owner:
    ```sql
    CREATE ROLE wrenstep_readonly LOGIN PASSWORD '<generate one>';
    GRANT CONNECT ON DATABASE neondb TO wrenstep_readonly;
    GRANT USAGE ON SCHEMA public TO wrenstep_readonly;
    GRANT SELECT ON ALL TABLES IN SCHEMA public TO wrenstep_readonly;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO wrenstep_readonly;
    ```
    Traffic analytics (visitors, referrers) is optional and paid (Plausible); first-party events already cover the funnel.

After Stage C, Claude adds the daily ops sweep and the monthly review (`ops/README.md` §2, Phase 2).

## What Claude never needs

- Your personal email, bank, brokerage or social passwords.
- Permission to spend money, sign anything, or post without an approved batch.
