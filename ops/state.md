# Company state

Updated by every run. Last update: 2026-12-28 (Monday check-in, owner answered).

## Phase

**Phase 1: pre-launch.** The site is hosted at wrenstep.fly.dev but not launched. No customers, no revenue.

## Snapshot

| Item | Now |
|---|---|
| Live courses | 20 (105 lessons) |
| Coming-soon courses (waitlist) | 1: ML Foundations (outline only) |
| SEO guides | 10 live |
| Content bank | Batch 1 and the 2026-12-28 queue are Approved (`marketing/content-bank.md`); the rest are drafts. Nothing posts before launch |
| Teacher voice audio | 19 of 20 live courses. Fine-tuning with LoRA uses the browser voice until the owner generates it |
| Domain | wrenstep.com (Squarespace Domains, registered 2026-12-14; turn on auto-renew) |
| Hosting | Live at wrenstep.fly.dev with Fly Managed Postgres (2026-12-15). Not launched: wrenstep.com still points to Squarespace |
| Email sending, AI tutor, checkout | Keys are set on Fly (2026-12-15), none tested in production yet. Sign-in waits on the wrenstep.com DNS change |
| CI (GitHub Actions) | Content check, typecheck, lint, build and the end-to-end learner journey (`npm run test:e2e`) on every pull request and on `main` |
| Unattended-run permissions | Allow rules in `.claude/settings.json` (2026-12-14) |

## Open decisions for the owner

1. Confirm the scope of "You do not need my approval until we get paying users" (2026-12-28). Until confirmed, the existing approval rules apply to future runs. This week's recommendations are all accepted (`ops/decisions.md`).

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
2. Next course: ML Foundations (outline only; next Wednesday build). Fine-tuning with LoRA was published 2026-12-28.
3. Content bank: before posting, run the on-screen prompts for approved videos in a real assistant.
4. UI, small: the floating "Ask <teacher>" button can cover the last line of the lesson player on phones, depending on scroll (`phone-learn-…png`).
5. Live-check code samples that call real APIs (Builder courses) once a test key is available.
6. Launch prep from `marketing/launch-plan.md`.
7. Docs still showing the old $25 Teams price (now $17, decision 2026-12-15): `marketing/brand.md` §7, `marketing/email-sequences.md` T1, `company/b2b-playbook.md`, `company/unit-economics.md`. Fix before any of that copy is used.

## Blocked

- **Scheduled runs:** all three work with GitHub access (Monday 2026-12-28, Wednesday 2026-12-23, Friday 2026-12-25). The 12-18 growth batch was never made.
- Domain, company mailbox, Gmail connector, social accounts, scheduler, ElevenLabs and Stripe: waiting on the owner (`ops/access-setup.md` Stage B/C). wrenstep.com bought 2026-12-14 (Squarespace Domains, expires 2027-12-14, transfer lock on). Next owner step: Google Workspace mailbox on wrenstep.com.
- Hosting: waiting on the owner for the Stripe webhook, the Squarespace DNS change and the smoke test (`ops/runbooks/hosting.md` steps 8, 9 and 11).
- Legal pages: PR #50 (2026-12-22) updates all five and removes the "not reviewed by a lawyer" line. The owner approved publishing on 2026-12-22, with a lawyer review due before paid traffic or the founding offer. The company name, address and state are already set on the live site. Open: the Stripe settings in `ops/runbooks/billing.md` "Going live" step 6.
- `npm run kpis` can't reach the production database from the scheduled runs (`ops/access-setup.md` item 14).
