# Wrenstep

**Learn an AI skill in minutes. Use it today.** Short, hands-on AI courses taught by AI teachers, with AI-coached exercises and verifiable certificates. There are two tracks:

- **AI at Work:** for non-coders (marketing, ops, sales, managers, founders).
- **AI Builder:** for developers (LLM APIs, RAG, agents, evals, AI coding assistants).

> The name "Wrenstep" was chosen on 2026-12-14 after "SkillSprint" hit a trademark conflict (see `company/name-check.md`). It lives in `lib/brand.ts`.

## What's in this repo

| Path | What it is |
|---|---|
| `app/`, `components/`, `lib/` | The Next.js platform (details below) |
| `content/courses/<slug>/` | Courses: `course.json` (slides, exercises, quizzes, exam) plus `lessons/*.md` |
| `content/guides/` | Free SEO guides that funnel into courses |
| `content/CONTENT_GUIDE.md`, `content/CATALOG.md` | The content quality bar, schema, and launch catalog |
| `company/` | Business plan, pricing, unit economics and financial model, KPIs, operations, B2B playbook, founder checklist, and legal drafts (`company/legal/` is rendered at `/legal/*`) |
| `marketing/` | Brand, social playbook, 60-second video scripts, LinkedIn posts, 30-day calendar, email sequences, SEO plan, and launch plan |
| `ops/` | How the company runs day to day: weekly owner check-in, scheduled runs and their runbooks, decision log, backlog, and the access setup steps (`ops/access-setup.md`) |
| `legacy/` | The previous 13-week AIE 600 course, kept as source material for the Builder track |

## The product

- **AI teacher player:** narrated, animated slides per lesson, with captions, speed control and keyboard navigation. Narration uses pre-generated neural-voice MP3s (`npm run voice`) when they exist, and falls back to the browser's built-in speech. Every teacher is clearly labeled as AI.
- **Lesson flow:** teacher walkthrough → written lesson → hands-on exercise with **AI coach feedback** → quick-check quiz. An **AI tutor** chat on every lesson knows that lesson's content.
- **Certificates:** a scenario-based exam (auto-graded on the server) plus a practical project graded against a rubric by Claude. Each certificate gets a public verification page, a one-click LinkedIn "Add certification" link, a social share image and a print-to-PDF option.
- **Monetization:**
  - **Free:** the full AI Quickstart course and its certificate, plus lesson 1 of every course.
  - **Pro:** $29/mo or $199/yr, with an optional Founding Member coupon.
  - **Teams:** $17/seat/mo billed annually, with invite links and an admin progress table.
  - Payments use Stripe Checkout, the billing portal and webhooks.
  - Referral reward is "give a month, get a month" as Stripe credit.
- **Growth plumbing:**
  - SEO: server-rendered course and guide pages, JSON-LD, sitemap, robots and OG images.
  - UTM and referral attribution, "coming soon" waitlists to measure demand, and magic-link email sign-in.
- **CEO dashboard (`/admin`):** MRR, subscribers, learners, weekly actives, the funnel, signup sources, waitlist demand, top lessons and 30-day AI cost.

## Run it locally

```bash
npm install
cp .env.example .env.local     # everything is optional locally
npm run dev                    # http://localhost:3000
```

With no environment variables set, the app still runs. It uses an embedded Postgres (PGlite) stored in `.data/`, and shows sign-in links on screen instead of emailing them. The AI tutor shows a "not configured" message. Set `DEV_FAKE_BILLING=1` to test Pro without Stripe, and `ADMIN_EMAILS=you@x.com` to open `/admin`.

Content commands:

```bash
npm run content          # validate + compile content (fails on any error)
npm run content:check    # validate only
npm run test:e2e         # end-to-end learner journey (starts its own dev server on :3100)
npm run test:ui          # browser UI check in Chrome: pages at desktop + phone size, form error states, a11y
node scripts/build-content.mjs --only <course-slug>
```

## Deploy (about 30 minutes)

1. **Database:** Fly Managed Postgres. `fly mpg create`, then `fly mpg attach` sets `DATABASE_URL`. Any Postgres works. The schema applies itself on first request, or run `npm run db:init`.
2. **Stripe:** `npm run stripe:setup` creates the products, the three prices (from `lib/brand.ts`), the Founding coupon and a Customer Portal configuration, then prints the env lines to add. It refuses a live key unless you pass `--live`. Add `--webhook-url https://<domain>/api/stripe/webhook` to also create the webhook endpoint with the right events. Check the whole billing flow in test mode with `npm run test:stripe` (needs the Stripe CLI; see `ops/runbooks/billing.md`).
3. **Resend:** verify your domain and get `RESEND_API_KEY`.
4. **Anthropic:** get `ANTHROPIC_API_KEY`. The tutor defaults to `claude-sonnet-5-5` and the project grader to `claude-opus-5-5`. Set `TUTOR_MODEL` and/or `TUTOR_OVERFLOW_MODEL` to cheaper models to lower costs; see `company/unit-economics.md`.
5. **Fly.io:** `fly apps create`, import the secrets, `fly deploy`, then point the domain at it. Step by step in `ops/runbooks/hosting.md` (`Dockerfile`, `fly.toml`; merges to `main` auto-deploy once `FLY_API_TOKEN` is set).
6. **Optional:**
   - Run `npm run voice` locally with ElevenLabs keys to generate the narration MP3s, then commit `public/audio` and `content/audio-manifest.json`.
   - Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` for privacy-friendly analytics.

`company/founder-checklist.md` has the full list of accounts, legal steps and costs.

## Adding a course

Read `content/CONTENT_GUIDE.md`, then copy an existing course folder and rewrite it. Run `node scripts/build-content.mjs --only <slug>` until there are no errors, set `"status": "live"`, and add the slug to `content/catalog-order.json`. Courses with `"status": "soon"` show a waitlist instead of lessons. Use the waitlist counts in `/admin` to decide what to build next.

## Production verification

Production requires `DATABASE_URL`. For remote databases, use a hostname matching the server certificate. The application, schema initializer and KPI script use full TLS verification. Configure the provider CA if the issuing authority is private. Test with staging credentials before deploying.

Apply the frozen baseline and numbered migrations with `npm run db:init` against a backed-up staging database first. This release adds the referral ledger, assessment request records, session revocation and login throttling. The startup path also applies pending migrations in a transaction, so the runtime role still needs schema permissions.

- Verify a new account, a returning account and team invitations. Confirm the owner sees a member only after acceptance.
- Run the test-mode billing suite. Check for unresolved credits with `SELECT learner, created_at FROM referral_rewards WHERE learner_credit IS NULL OR referrer_credit IS NULL`. Reconcile with Stripe balance transactions using learner and side metadata before manually granting any credit.
- On a shared browser, save an exam draft and sign out. Verify the next account opens an empty draft. Interrupt a grading request and retry unchanged to recover its result.
- Confirm the deployed site URL, support email and company details in the rendered legal pages.

### Release checks

- Add a new numbered file under `db/migrations/` for each schema change. The runner verifies checksums for the baseline and previously applied files. Run `node scripts/check-migration.mjs` with a staging DATABASE_URL to rehearse an upgrade and repeat run in a temporary schema. The transaction rolls back.
- `node --env-file=.env.local scripts/grader-check.mjs` makes three billable model calls using synthetic work. Stop other dev servers in the same checkout first.
- For production UI checks, set `UI_DATABASE_URL` to a disposable local database named `wrenstep_ui`. The CI job provisions one. Without it the UI suite runs in development mode.
- Configure `COMPANY_LEGAL_NAME`, `COMPANY_MAILING_ADDRESS` and `COMPANY_GOVERNING_STATE` on the server. Only use confirmed public details. Until all three are set, each legal page says it is an unfinished draft, and until the state is set the Terms omit the governing-law and courts clauses. `COMPANY_PHONE` is optional and appears in the California notice.
