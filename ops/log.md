# Run log

Newest first. One short entry per run.

## 2027-01-01: Friday growth (scheduled)
- Queued next week's batch in `marketing/queue/2027-01-04/`: 6 video scripts (S41–S46) and 8 LinkedIn posts (L29–L36), numbered for Monday. All drafts; nothing posted or sent.
- Wrote 2 SEO guides (G11 asking AI about your own documents, G12 what to automate first) and linked to them from five older guides. They are in a separate open pull request, "[ops] growth guides 2027-01-01", because merging deploys to the public site and guides go to the owner on Mondays (12-28 D4). The routine's prompt still says the site isn't hosted.
- Ran each guide's main prompt once in Claude with the guide's example; both held up. Not run: the guides' shorter prompts, the videos' on-screen prompts, and anything in ChatGPT or Gemini. Keyword volumes weren't checked.
- Found a gap in the automation audit lesson: its scoring can put a task that moves money in "automate now". Added to the backlog.
- No learner data yet (no database access). No newsletter (not running) and no B2B outreach (not launched).
- Next: Monday check-in asks for approval by number. If 15 and 16 are approved, merge the guides pull request once its CI is green.

## 2026-12-30: Wednesday build (scheduled)
- No learner data yet: not launched, and this run can't reach the database. Nothing urgent in the inbox.
- **Wrote the ML Foundations course** (5 lessons, 17 quiz questions, 10-question exam, project). Still `soon`: only its outline and description show on the waitlist page. Every Python block in the lessons was run in NumPy 2.6 and the outputs match, and the "break it" exercise results were checked too. Lesson 1's slides fit at phone and desktop size.
- **UI bug hunt, fixed:** on phones, the floating "Ask <teacher>" button sat on top of slide controls, "Report a problem", the email box and the "Create free account" button. It now tucks away while it would cover something you can tap. New check in `npm run test:ui`, confirmed to fail with the old behavior. Looked at phone screenshots of the home, lesson, pricing and waitlist pages; nothing else stood out. No full flow was walked by hand this week.
- **Teams price corrected to $17** in the internal docs and the unsent T1 email, as decided on 12-15. Re-ran the financial model with it: 24-month net falls from $156k to $97k if the lower price wins no extra seats.
- Next: the check-in asks about publishing ML Foundations and about Teams volume discounts, and proposes the next course.

## 2026-12-28: Monday check-in (scheduled)
- Wrote `ops/checkins/2026-12-28.md`: 4 decisions (publish LoRA course, merge PR #49, database switch, who approves guides) and 20 items to approve (16 new, Batch 1 carried over).
- Content check: 21 courses (19 live, 100 lessons), 8 guides, 0 errors; the LoRA course passes `--full`. KPIs, Sentry and uptime: n/a (no database access, no Sentry connector, site blocked by the sandbox network).
- Next: Wednesday build writes ML Foundations.
- **Owner answered the same day:** all recommendations for this week accepted. The scope of "no approval until paying users" is still to be confirmed. Merged PR #49 (sign-in source) and PR #54 (2 guides, prompts tried in Claude first). Published the Fine-tuning with LoRA course: now 20 live courses, 105 lessons, 10 guides. Marked Batch 1 and this week's queue Approved.
- Not done here: the database switch (needs the owner's Mac) and LoRA teacher audio (owner's ElevenLabs key). Nobody on the LoRA waitlist was emailed.

## 2026-12-25: Friday growth (scheduled)
- Queued next week's batch in `marketing/queue/2026-12-28/`: 6 video scripts (S35–S40) and 8 LinkedIn posts (L21–L28), numbered for Monday. All drafts; nothing posted or sent.
- Wrote 2 SEO guides (G9 what not to share with AI at work, G10 few-shot prompting). They are in a separate open pull request, "[ops] growth guides 2026-12-25", because merging to `main` now deploys to the public site and publishing guides needs the owner's OK. The run's instructions still said the site isn't hosted.
- Not done: the on-screen prompts and guide templates haven't been run in ChatGPT, Claude or Gemini (no access here), and keyword volumes weren't checked. No newsletter (not running) and no B2B outreach (not launched). No learner data yet: no database access.
- Next: Monday check-in asks for approval by number. If 15 and 16 are approved, merge the guides pull request once its CI is green.

## 2026-12-23: Wednesday build (scheduled)
- No learner data yet: not launched, and this run can't reach the database. No urgent inbox items and no owner answers in the 12-21 check-in.
- **Wrote the Fine-tuning with LoRA course** (5 lessons, 15 quiz questions, 10-question exam, project). Still `soon`; publishing goes to the next check-in. The Python samples ran end to end on a tiny CPU model (TRL 1.20, PEFT 0.22), with only CPU settings and extra logging changed. Not run: a real GPU training run and the `vllm serve` command.
- **UI bug hunt, fixed:** on phones, long slides were cut off in the lesson player (77 of 139 slides sampled from live courses, now 0). The waitlist form had the squeezed-email-box bug fixed on sign-up on 12-16. Lesson feedback, course rating and "Report a problem" now show an error when the connection drops, instead of hanging or failing silently.
- Removed "Most popular", "Popular skills" and "Popular team courses" from the home and Teams pages: there are no customers yet, so nothing backs those claims.
- Tutor now defaults to Sonnet 5.5; the grader stays on Opus 5.5 (12-14 D1 default). No live AI call was made (no key in this run).
- `npm run test:ui` now covers slides, waitlist forms and offline feedback, and runs both screen sizes at once. `build-content.mjs --only <slug> --full` checks a `soon` course like a live one.
- Next: ML Foundations course. PR #49 (sign-in code, owner merges) left alone.

## 2026-12-22: creator test setup (interactive session)
- Owner approved a creator test capped at $500 (`ops/decisions.md`).
- Fixed: signups lost their campaign or referral source when the sign-in email was opened in another browser. It is now saved with the login token.
- Added a per-campaign view (signups and subscribers) to `/admin` and `npm run kpis`. Creator links use `?utm_source=youtube&utm_medium=creator&utm_campaign=<handle>`.
- Next: owner picks creators from the shortlist and approves the outreach message.

## 2026-12-21: Monday check-in (scheduled)
- Wrote `ops/checkins/2026-12-21.md`: 1 decision (Wed/Fri runs produced nothing on 12-16/12-18), Batch 1 approval carried over, launch and legal-placeholder blockers.
- The 12-14 D1/D2 defaults went ahead (A) on 12-17. The tutor model switch is queued for the Wednesday build.
- Content check: 21 courses (19 live, 100 lessons), 8 guides, 0 errors. KPIs and Sentry: n/a (no DB URL or connector in scheduled runs; the site is blocked by the sandbox network).
- Left PR #45 (the owner's DB-disconnect backoff, CI green) alone.

## 2026-12-16: sign-up error bug + browser UI check (interactive session)
- Fixed: after any sign-up error (bad email, rate limit, email down), the error text shared the input's row and squeezed the email box to 34px, so it couldn't be edited. Errors now sit under the row, are announced (`role="alert"`), clear when you type, and a network failure no longer leaves the button stuck on "Sending…".
- Added `npm run test:ui` (headless Chrome via playwright-core + axe-core): 12 pages at desktop and phone size, plus 5 forced error states on each of the 3 sign-up forms. Runs in CI on every PR; confirmed it fails on the old form (93 checks).
- Added `ops/runbooks/ui-bug-hunt.md`, now a step of the Wednesday build sprint. Open warning for it: small tap targets in the lesson player (slide dots, ‹ ›, "Report a problem").

## 2026-12-15: first Fly deploy (interactive session)
- Created the `wrenstep` Fly app (one machine, `sjc`) and the `wrenstep-db` Managed Postgres cluster. Public pages return 200 at wrenstep.fly.dev and the schema is applied.
- Fixed: the Docker image left out `company/legal`, so every `/legal/*` page would have been missing.
- Known: logs say `@sentry/server-runtime-injection` is missing from the standalone build, so some Sentry tracing spans aren't recorded.
- Fixed: redirects after sign-in, sign-out and checkout went to `https://0.0.0.0:3000` behind Fly's proxy. Use `appUrl()` from `lib/request-url.ts`, never `req.url`, to build them.
- Set up auto-deploy from `main` after CI passes.
- Next: owner creates the Stripe webhook, changes the DNS, then runs the smoke test (`ops/runbooks/hosting.md`).

## 2026-12-15: billing ready for prod review (interactive session)
- Owner asked: test every Stripe flow, make managing and cancelling easy, get to prod-ready.
- Fixed: a second checkout could bill a subscriber twice; no visible Cancel button; no failed-payment notice; out-of-order webhooks could show stale status; scheduled cancels set via `cancel_at` were missed; first activation after 3-D Secure wasn't counted.
- Added a Plan & billing card on the dashboard, `npm run stripe:setup` (products, prices, coupon, no-dark-pattern portal) and `npm run test:stripe` (full test-mode run). See `ops/runbooks/billing.md`.
- Next: owner runs setup and the test on their Mac in test mode; go-live steps in the runbook.

## 2026-12-14: automation repair and check-in recovery (interactive session)
- The Monday check-in run worked but could not push: the scheduled runs are not authorized for this repository. Recovered its check-in from the run transcript into `ops/checkins/2026-12-14.md`.
- Updated the three scheduled runs: Wrenstep name, start from main (old setup-branch fallback removed), merge own PRs on green CI per the 2026-12-14 decision, and print all ops/ output in the reply if a push is refused.
- Blocked on owner: add softwaresCabe/AI-course- to each Wrenstep scheduled run at claude.ai/code/routines.
- Next: Wednesday build (Fine-tuning with LoRA).

## 2026-12-14: course feedback and quality tracking (interactive session)
- Learners can now tap "Was this lesson useful?" (with an optional private comment), rate a course 1–5 stars after the certificate exam (would-recommend + one open question), and report a problem on any slide, quiz question or exam question.
- Quiz and exam answers are now recorded per question, so we can see the most-missed questions.
- New Course quality section in `/admin` and in `npm run kpis`: completion and drop-off by lesson, average quiz score, most-missed questions, exam pass rate, ratings, new comments, open reports, and flagged weakest lessons (`lib/quality.mjs`).
- All three weekly runbooks now use the feedback: Monday reports it, Wednesday fixes reports and the weakest lessons first, Friday turns confusions into content (never into public claims).
- Next: nothing needed until launch; the report fills in once learners arrive.

## 2026-12-14: build work (interactive session)
- Added the end-to-end learner journey test (`npm run test:e2e`), now in CI.
- Wrote the AI Safe at Work course (4 lessons, quizzes, certificate exam). Validated; site not hosted, so nothing is public yet.
- Wrote the AI for Leaders course (5 lessons, quizzes, certificate exam).
- Wrote the AI for Sales & Customer Success course. Owner decided Founding limit, affiliate/referral terms and MCP version.
- Built the Founding Member page (/founding) with a real spots counter, enforced limit and end date; covered by the e2e test.
- Made the Wrenstep logo (wren mark), favicon, social avatar and link preview; palette in `marketing/brand.md`.
- Wrote the AI for Slides, Images & Video course (5 lessons: deck outlines, image prompts, consistent style, short video, rights and disclosure).
- Content bank: added `marketing/content-bank.md` (approval tracker, pre-approval check), 4 new video scripts (S31–S34), renamed "The Sprint" newsletter and "Sprint Hour" leftovers, reworded L16 (no learner claims before launch). Fixed `company/name-check.md`, where the rename had changed the SkillSprint conflict findings to "Wrenstep".
- Wrote the Fast & Cheap Inference course (5 lessons: cost logging, prompt caching, routing and cascades, batching and streaming, vLLM break-even).
- Next: keys and local .env setup with the owner; Fine-tuning with LoRA and ML Foundations go to the Wednesday build runs.

## 2026-12-14: name chosen (interactive session)
- "SkillSprint" conflicts with a live US mark; owner chose **Wrenstep** after two shortlist rounds (`company/name-check.md`).
- Renamed the app, docs and marketing; legal drafts renamed (name only) with the owner's OK.
- Owner bought wrenstep.com (Squarespace Domains); confirmed at the .com registry.
- Next: the company mailbox and social handles (`ops/access-setup.md` Stage B).

## 2026-12-14: setup continued (interactive session)
- Owner approved continuing setup with full repo permission until production (`ops/decisions.md`).
- Added `.claude/settings.json` allow rules so scheduled runs don't stall on permission prompts.
- Added CI (`.github/workflows/ci.yml`): content check, typecheck, lint, build.
- Fixed `ops/state.md`: setup PR #1 was merged on 2026-12-13.
- Next: owner turns on phone notifications; Stage B starts with the name/trademark check before buying a domain.

## 2026-12-13: scheduled runs created
- Opened setup pull request softwaresCabe/AI-course-#1.
- Created the Monday check-in, Wednesday build and Friday growth runs (Pacific time, push notifications, no connectors).
- Next: first build run Wednesday 2026-12-16 (check-in Monday 2026-12-14 comes first).

## 2026-12-13: setup (interactive session)
- Built the product, 14 live courses, 8 guides, company and marketing plans. All checks pass.
- Wrote this operating system (`ops/`).
- Next: owner grants access (see `ops/access-setup.md`), then the scheduled runs are created.
