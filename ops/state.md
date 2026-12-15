# Company state

Updated by every run. Last update: 2026-12-14 (setup session, continued).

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

1. AI model for tutor and grader: keep Claude Opus 5.5 (best quality, about 2x the modeled cost) or switch to Sonnet 5.5. Recommendation: Sonnet 5.5 for the tutor, Opus 5.5 for project grading.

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

- **Scheduled runs can't push** (found 2026-12-14): the repository is not attached to the Wrenstep scheduled runs. Owner adds it at claude.ai/code/routines. Runs paste their ops/ output in the reply until then.
- Domain, company mailbox, Gmail connector, social accounts, scheduler, ElevenLabs and Stripe: waiting on the owner (`ops/access-setup.md` Stage B/C). wrenstep.com bought 2026-12-14 (Squarespace Domains, expires 2027-12-14, transfer lock on). Next owner step: Google Workspace mailbox on wrenstep.com.
- Hosting: waiting on the owner for the Stripe webhook, the Squarespace DNS change and the smoke test (`ops/runbooks/hosting.md` steps 8, 9 and 11).
- Legal pages are public on wrenstep.fly.dev with unfilled placeholders, and the privacy policy and `company/b2b-playbook.md` still name Neon (and, in the playbook, Vercel). Edits need owner approval.
- `npm run kpis` can't reach the production database from the scheduled runs (`ops/access-setup.md` item 14).
