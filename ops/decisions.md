# Owner decisions

Newest first. Every run must follow these. Only the owner adds or changes a decision (Claude records it when the owner answers).

| Date | Decision | Owner's words / notes |
|---|---|---|
| 2026-12-21 | Database stays on **Fly Managed Postgres** (`wrenstep-db`, $4/month); no move to a self-run Postgres. | After asking to move the database off Neon (it was already on Fly) and mentioning a non-managed database, chose "Keep Fly Managed Postgres" on the decision card. |
| 2026-12-15 | Database: **Fly Managed Postgres**, Developer plan, $4/month (`wrenstep-db`, San Jose). Replaces Neon Free in the hosting decision below. | Asked "what do we need neon for if we are using fly ?", first chose a self-run Fly Postgres, then "yes, create wrenstep-db on the $4 managed plan". |
| 2026-12-15 | Hosting: **Fly.io** on the existing Fly account (replaces the Vercel plan), with Neon Free Postgres and Resend free email (database superseded the same day by Fly Managed Postgres, row above). | Approved the hosting spend ("Vercel Pro, free DB and email"), then asked "why is this project not being hosted in fly like my other forkline project?" and chose "Fly.io, reuse my account". Steps: `ops/runbooks/hosting.md`. |
| 2026-12-15 | Pro pricing and free tier unchanged: $29/month or $199/year, Founding $149 first year. | Chose "Keep everything as is" on the decision card (options were widening the free tier or lowering Pro to $19/$149). |
| 2026-12-15 | Teams price lowered to **$17/seat/month, billed yearly** ($204/seat/yr, min 3 seats). Pro unchanged for now. | Chose "Yes, $17/seat ($204/yr)" on the decision card. |
| 2026-12-14 | Build course feedback and quality tracking: one-tap "Was this lesson useful?" with an optional comment, a 1–5 star course rating after the certificate exam (plus would-recommend and one open question), "Report a problem" on every slide and question, and a course quality view in `/admin` and `npm run kpis`. Learner comments and ratings stay private; ratings are never shown publicly unless the owner approves, and never invented. All three weekly runs use the feedback (see the runbooks). | "yes" to the plan; "also please use this feedback to your advange in our automated weekly reviews" |
| 2026-12-14 | Founding Member offer: $149 first year, capped at 1,000 members or 90 days, whichever comes first, with a live spots-left counter. | Chose "Yes, 1,000 or 90 days" on the decision card. |
| 2026-12-14 | Affiliate program: 30% recurring for up to 12 months. Referral credit: $29 each, max 12 a year. | Chose "Approve both" on the decision card. |
| 2026-12-14 | MCP course teaches SDK v2 (current stable) with a short v1 note. | Chose "Yes, v2 with v1 note" on the decision card. |
| 2026-12-14 | Legal drafts: swap the name SkillSprint for Wrenstep only; no other legal text changes. | Chose "Yes, name swap only" on the decision card. |
| 2026-12-14 | Company name: **Wrenstep** (wrenstep.com). Replaces "SkillSprint" in the app, docs and marketing. Legal pages are renamed only with separate approval. | "lets fo Wrenstep" |
| 2026-12-14 | Rename the company before buying a domain, mailbox or handles. "Wrenstep" stays the working name in the app until a new name is picked and cleared. | Chose "Rename (I shortlist options)" on the decision card. See `company/name-check.md`. |
| 2026-12-14 | Continue setup as Claude recommends. Until the move to production, Claude has full permission for code and repo changes, including adding `.claude/settings.json` allow rules and merging its own pull requests once CI passes. Still never spends money, posts publicly, emails customers, or changes prices or legal text without asking first. Hosting stays last. | "Lets continue with set up as you reccomend. you have full permissions to do what is needed in this company until we move to prod." |
| 2026-12-13 | Start the weekly flow. Owner time zone: Pacific. Scheduled runs: Monday 9:41 am check-in, Wednesday 1:17 pm build, Friday 11:23 am growth (all PT), in the "AI-course-" environment, push notifications on, no connectors attached. | "Yes, open the PR and create the scheduled runs. I am in PST zone" |
| 2026-12-13 | Set up a day-to-day operating flow with owner check-ins before doing hosting. Hosting is the last step. | "As for hosting lets leave that for last. I want to first make sure we have a flow for you to run the company on that day to day." |
| 2026-12-12 | No paid ads unless there is strong conviction they will be profitable. | Gate in `company/unit-economics.md` §6; owner approves any test. |
| 2026-12-12 | Pricing: Claude's call, optimized for profit. Pro $29/month or $199/year, Founding $149/year, Teams $25/seat/month annual (min 3), 14-day guarantee. | Prices live in `lib/brand.ts`. Publishing prices still needs owner approval at launch. |
| 2026-12-12 | AI teacher format: AI voice + animated slides, disclosed as AI. | No third-party videos. |
| 2026-12-12 | Payment processor: Stripe. | |
| 2026-12-12 | Audience at launch: individuals and teams equally. | |
