# Company state

Updated by every run. Last update: 2027-01-01 (Friday growth).

## Phase

**Phase 1: pre-launch.** The site is hosted at wrenstep.fly.dev but not launched. No customers, no revenue.

## Snapshot

| Item | Now |
|---|---|
| Live courses | 20 (105 lessons) |
| Coming-soon courses (waitlist) | 1: ML Foundations (written 2026-12-30, 5 lessons; waits for the owner's OK to publish) |
| SEO guides | 10 live, 2 waiting for approval (G11, G12, open pull request "[ops] growth guides 2027-01-01") |
| Content bank | Batch 1 and the 2026-12-28 queue are Approved (`marketing/content-bank.md`); the 2027-01-04 queue (14 posts) and the rest are drafts. Nothing posts before launch |
| Teacher voice audio | 19 of 20 live courses. Fine-tuning with LoRA uses the browser voice until the owner generates it |
| Domain | wrenstep.com (Squarespace Domains, registered 2026-12-14; turn on auto-renew) |
| Hosting | Live at wrenstep.fly.dev with Fly Managed Postgres (2026-12-15). Not launched: wrenstep.com still points to Squarespace |
| Email sending, AI tutor, checkout | Keys are set on Fly (2026-12-15), none tested in production yet. Sign-in waits on the wrenstep.com DNS change |
| CI (GitHub Actions) | Content check, typecheck, lint, build and the end-to-end learner journey (`npm run test:e2e`) on every pull request and on `main` |
| Unattended-run permissions | Allow rules in `.claude/settings.json` (2026-12-14) |

## Open decisions for the owner

1. Confirm the scope of "You do not need my approval until we get paying users" (2026-12-28). Until confirmed, the existing approval rules apply to future runs. This week's recommendations are all accepted (`ops/decisions.md`).
2. **For the 2027-01-04 check-in: publish ML Foundations?** Recommendation: yes, with the browser voice, like LoRA. It passes the full content check and every Python sample in the lessons was run.
3. **For the 2027-01-04 check-in: Teams volume discounts.** The tiers in `company/pricing.md` §5 ($270 at 25–99 seats, floor $225) were set against the old $300 list price and are now above the $204 list. Recommendation: no volume discount until a customer with 25+ seats asks.
4. **For the 2027-01-04 check-in, FYI:** the financial model re-run at $17/seat, with no extra seats assumed: 24-month net $97k (was $156k), first positive month M10 (was M9), conservative-case cash low point −$19k (was −$17k), still inside the $25k reserve. The paid-ads gate in `company/unit-economics.md` §6 still uses ~$18 blended contribution and a ~$55 maximum CAC; at $17/seat that is ~$16 and ~$48. Left unchanged, because it's the owner's gate.
5. **For the 2027-01-04 check-in: approve the growth batch**, items 1–16 in `marketing/queue/2027-01-04/README.md`. Approving 15 and 16 publishes two guides; then merge their pull request.
6. **For the 2027-01-04 check-in: update the Friday routine's prompt.** It still says the site isn't hosted and tells the run to merge guides. Runs hold guides anyway, because merging deploys them publicly.

**Owner to do, already approved:**
1. Database switch from their Mac (`ops/runbooks/database.md` section 4), before launch.
2. `node scripts/gen-voice.mjs --only fine-tuning-lora` on their Mac.

Defaulted on 2026-12-17 (no answer within 3 days, check-in 2026-12-14): tutor Sonnet 5.5 + grader Opus 5.5 (applied in `lib/ai.ts` on 2026-12-23; a `TUTOR_MODEL` or `ANTHROPIC_MODEL` secret on Fly would override it); audio stays in git until hosting, so it can move to Fly storage now.

## Backlog (top = next)

0. After launch: every Wednesday build starts with learner feedback (open problem reports, weakest lessons), per `ops/runbooks/weekly-build.md`. Shipped 2026-12-14.
1. **Teacher voice audio, remaining 18 live courses (owner runs, on their Mac).** Done 2026-12-14: all 19 live courses voiced (PR #28). For each, run `node scripts/gen-voice.mjs --only <slug>` (check ElevenLabs credit first; each course uses about what AI Quickstart did), then tell Claude which ones ran so it can check playback and commit `public/audio`, `content/audio-manifest.json` and `content/audio-hashes.json`. Tick each one off here.
    - [x] ai-quickstart (2026-12-14)
    - [x] prompting-that-works (2026-12-14)
    - [x] ai-writing-email (2026-12-14)
    - [x] ai-safe-at-work (2026-12-14)
    - [x] ai-meetings-research (2026-12-14)
    - [x] ai-spreadsheets-data (2026-12-14)
    - [x] ai-presentations-visuals (2026-12-14)
    - [x] ai-marketing-content (2026-12-14)
    - [x] ai-sales-success (2026-12-14)
    - [x] ai-for-leaders (2026-12-14)
    - [x] no-code-ai-automation (2026-12-14)
    - [x] custom-ai-assistants (2026-12-14)
    - [x] ai-coding-assistants (2026-12-14)
    - [x] how-llms-work (2026-12-14)
    - [x] llm-apis-101 (2026-12-14)
    - [x] rag-pgvector (2026-12-14)
    - [x] ai-agents-mcp (2026-12-14)
    - [x] evals-guardrails (2026-12-14)
    - [x] inference-cost (2026-12-14)
2. Pick the next course. The outline list is empty: ML Foundations was written 2026-12-30 and Fine-tuning with LoRA was published 2026-12-28. Propose 2–3 candidates at the next check-in.
3. Content bank: before posting, run the on-screen prompts for approved videos in a real assistant.
4. ~~"Ask <teacher>" button covering controls on phones~~ Fixed 2026-12-30, with a check in `npm run test:ui`.
5. Live-check code samples that call real APIs (Builder courses) once a test key is available.
6. Launch prep from `marketing/launch-plan.md`.
7. ~~Docs showing the old $25 Teams price~~ Fixed 2026-12-30 (volume tiers wait for the owner, see Open decisions).
8. Lesson `no-code-ai-automation/spot-automation-opportunities`: add "Safe = 1 always needs a person's approval, whatever the total", as in guide G12. Align video S19's three questions with the lesson before recording.

## Blocked

- **Scheduled runs:** all three work with GitHub access (Monday 2026-12-28, Wednesday 2026-12-23, Friday 2027-01-01). The 12-18 growth batch was never made.
- Domain, company mailbox, Gmail connector, social accounts, scheduler, ElevenLabs and Stripe: waiting on the owner (`ops/access-setup.md` Stage B/C). wrenstep.com bought 2026-12-14 (Squarespace Domains, expires 2027-12-14, transfer lock on). Next owner step: Google Workspace mailbox on wrenstep.com.
- Hosting: waiting on the owner for the Stripe webhook, the Squarespace DNS change and the smoke test (`ops/runbooks/hosting.md` steps 8, 9 and 11).
- Legal pages: PR #50 (2026-12-22) updates all five and removes the "not reviewed by a lawyer" line. The owner approved publishing on 2026-12-22, with a lawyer review due before paid traffic or the founding offer. The company name, address and state are already set on the live site. Open: the Stripe settings in `ops/runbooks/billing.md` "Going live" step 6.
- `npm run kpis` can't reach the production database from the scheduled runs (`ops/access-setup.md` item 14).
