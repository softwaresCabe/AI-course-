# Company state

Updated by every run. Last update: 2026-12-21 (Monday check-in).

## Phase

**Phase 1: pre-launch.** The site is built but not hosted. No customers, no revenue.

## Snapshot

| Item | Now |
|---|---|
| Live courses | 19 (100 lessons) |
| Coming-soon courses (waitlist) | 2 |
| SEO guides | 8 |
| Content bank (approved social posts) | 0 approved; 34 video scripts, 20 LinkedIn posts and the email sequences tracked as drafts in `marketing/content-bank.md` |
| Teacher voice audio | AI Quickstart: generated with ElevenLabs (35 slides, 6 lessons, 2026-12-14). Other courses: browser voice fallback |
| Domain | wrenstep.com (Squarespace Domains, registered 2026-12-14; turn on auto-renew) |
| Hosting | Live at wrenstep.fly.dev with Fly Managed Postgres (2026-12-15). Not launched: wrenstep.com still points to Squarespace |
| Email sending, AI tutor, checkout | Keys are set on Fly (2026-12-15), none tested in production yet. Sign-in waits on the wrenstep.com DNS change |
| CI (GitHub Actions) | Content check, typecheck, lint, build and the end-to-end learner journey (`npm run test:e2e`) on every pull request and on `main` |
| Unattended-run permissions | Allow rules in `.claude/settings.json` (2026-12-14) |

## Open decisions for the owner

1. Wednesday build / Friday growth runs left no trace on 12-16 and 12-18. Owner checks them at claude.ai/code/routines (check-in 2026-12-21 D1).
2. Content bank Batch 1 approval (carried over from 2026-12-14).

Defaulted on 2026-12-17 (no answer within 3 days, check-in 2026-12-14): tutor Sonnet 5.5 + grader Opus 5.5 (not yet applied in `lib/ai.ts`; Wednesday build); audio stays in git until hosting, so it can move to Fly storage now.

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
2. Next courses from the coming-soon list, in this order until waitlist data exists: Fine-tuning with LoRA, ML Foundations.
3. Content bank: owner reviews Batch 1 in `marketing/content-bank.md` (drafts are checked and ready).
4. Live-check code samples that call real APIs (Builder courses) once a test key is available.
5. Launch prep from `marketing/launch-plan.md`.

## Blocked

- **Scheduled runs** (found 2026-12-14): the Monday run has GitHub access as of 2026-12-21. The Wednesday 12-16 and Friday 12-18 runs left no output. Owner checks them at claude.ai/code/routines.
- Domain, company mailbox, Gmail connector, social accounts, scheduler, ElevenLabs and Stripe: waiting on the owner (`ops/access-setup.md` Stage B/C). wrenstep.com bought 2026-12-14 (Squarespace Domains, expires 2027-12-14, transfer lock on). Next owner step: Google Workspace mailbox on wrenstep.com.
- Hosting: waiting on the owner for the Stripe webhook, the Squarespace DNS change and the smoke test (`ops/runbooks/hosting.md` steps 8, 9 and 11).
- Legal pages: PR #50 (2026-12-22) updates all five and removes the "not reviewed by a lawyer" line. The owner approved publishing on 2026-12-22, with a lawyer review due before paid traffic or the founding offer. The company name, address and state are already set on the live site. Open: confirm the exact legal form of CabeSoftwares, add the ZIP code, and the Stripe settings in `ops/runbooks/billing.md` "Going live" step 6.
- `npm run kpis` can't reach the production database from the scheduled runs (`ops/access-setup.md` item 14).
