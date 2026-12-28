# Company state

Updated by every run. Last update: 2026-12-25 (Friday growth).

## Phase

**Phase 1: pre-launch.** The site is hosted at wrenstep.fly.dev but not launched. No customers, no revenue.

## Snapshot

| Item | Now |
|---|---|
| Live courses | 19 (100 lessons) |
| Coming-soon courses (waitlist) | 2: Fine-tuning with LoRA (fully written, waiting for approval to publish), ML Foundations (outline only) |
| SEO guides | 8 live, 2 written and waiting for approval (open pull request "[ops] growth guides 2026-12-25") |
| Content bank (approved social posts) | 0 approved; 34 video scripts, 20 LinkedIn posts and the email sequences tracked as drafts in `marketing/content-bank.md`. Plus 6 scripts and 8 LinkedIn posts in `marketing/queue/2026-12-28/` |
| Teacher voice audio | AI Quickstart: generated with ElevenLabs (35 slides, 6 lessons, 2026-12-14). Other courses: browser voice fallback |
| Domain | wrenstep.com (Squarespace Domains, registered 2026-12-14; turn on auto-renew) |
| Hosting | Live at wrenstep.fly.dev with Fly Managed Postgres (2026-12-15). Not launched: wrenstep.com still points to Squarespace |
| Email sending, AI tutor, checkout | Keys are set on Fly (2026-12-15), none tested in production yet. Sign-in waits on the wrenstep.com DNS change |
| CI (GitHub Actions) | Content check, typecheck, lint, build and the end-to-end learner journey (`npm run test:e2e`) on every pull request and on `main` |
| Unattended-run permissions | Allow rules in `.claude/settings.json` (2026-12-14) |

## Open decisions for the owner

1. **For the next check-in:** approve the growth batch by number, `marketing/queue/2026-12-28/README.md`. Items 15 and 16 (guides) go public on wrenstep.fly.dev when their pull request is merged.
2. Content bank Batch 1 approval (carried over from 2026-12-14).
3. **For the next check-in:** publish the Fine-tuning with LoRA course? If yes: set `"status": "live"`, update course and lesson counts in the docs, and the owner runs `node scripts/gen-voice.mjs --only fine-tuning-lora` (until then it uses the browser voice).
4. **For the next check-in:** may runs merge guides on green CI before launch? The 2026-12-14 merge permission was "until we move to prod", and `main` now auto-deploys to a public site, so this run held them. Recommendation: keep approving guides on Monday, and keep merging drafts and ops notes on green CI.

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
2. Next course: ML Foundations (outline only; next Wednesday build). Fine-tuning with LoRA was written 2026-12-23 and is still `soon`.
3. Content bank: owner reviews Batch 1 in `marketing/content-bank.md` (drafts are checked and ready).
4. UI, small: the floating "Ask <teacher>" button can cover the last line of the lesson player on phones, depending on scroll (`phone-learn-…png`).
5. Live-check code samples that call real APIs (Builder courses) once a test key is available.
6. Launch prep from `marketing/launch-plan.md`.
7. Docs still showing the old $25 Teams price (now $17, decision 2026-12-15): `marketing/brand.md` §7, `marketing/email-sequences.md` T1, `company/b2b-playbook.md`, `company/unit-economics.md`. Fix before any of that copy is used.

## Blocked

- **Scheduled runs:** all three work with GitHub access (Monday 2026-12-21, Wednesday 2026-12-23, Friday 2026-12-25). The 12-18 growth batch was never made.
- Domain, company mailbox, Gmail connector, social accounts, scheduler, ElevenLabs and Stripe: waiting on the owner (`ops/access-setup.md` Stage B/C). wrenstep.com bought 2026-12-14 (Squarespace Domains, expires 2027-12-14, transfer lock on). Next owner step: Google Workspace mailbox on wrenstep.com.
- Hosting: waiting on the owner for the Stripe webhook, the Squarespace DNS change and the smoke test (`ops/runbooks/hosting.md` steps 8, 9 and 11).
- Legal pages: PR #50 (2026-12-22) updates all five and removes the "not reviewed by a lawyer" line. The owner approved publishing on 2026-12-22, with a lawyer review due before paid traffic or the founding offer. The company name, address and state are already set on the live site. Open: the Stripe settings in `ops/runbooks/billing.md` "Going live" step 6.
- `npm run kpis` can't reach the production database from the scheduled runs (`ops/access-setup.md` item 14).
