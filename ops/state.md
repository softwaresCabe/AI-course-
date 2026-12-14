# Company state

Updated by every run. Last update: 2026-12-14 (setup session, continued).

## Phase

**Phase 1: pre-launch.** The site is built but not hosted. No customers, no revenue.

## Snapshot

| Item | Now |
|---|---|
| Live courses | 17 (90 lessons) |
| Coming-soon courses (waitlist) | 4 |
| SEO guides | 8 |
| Content bank (approved social posts) | 0 approved; drafts in `marketing/` |
| Teacher voice audio | Not generated (browser voice fallback) |
| Domain | wrenstep.com (Squarespace Domains, registered 2026-12-14; turn on auto-renew) |
| Hosting, Stripe live, email sending | Not set up (owner decided: last) |
| CI (GitHub Actions) | Content check, typecheck, lint, build and the end-to-end learner journey (`npm run test:e2e`) on every pull request and on `main` |
| Unattended-run permissions | Allow rules in `.claude/settings.json` (2026-12-14) |

## Open decisions for the owner

1. AI model for tutor and grader: keep Claude Opus 5.5 (best quality, about 2x the modeled cost) or switch to Sonnet 5.5. Recommendation: Sonnet 5.5 for the tutor, Opus 5.5 for project grading.

## Backlog (top = next)

1. Founding Member page with a live spots counter (decided 2026-12-14: 1,000 members or 90 days).
2. Generate teacher voice audio (needs an ElevenLabs key; see `ops/access-setup.md`).
3. Next courses from the coming-soon list, in this order until waitlist data exists: AI Presentations & Visuals, Inference Cost, Fine-tuning with LoRA, ML Foundations.
4. Content bank: 30 days of approved posts and video scripts ready for launch.
5. Live-check code samples that call real APIs (Builder courses) once a test key is available.
6. Launch prep from `marketing/launch-plan.md`.

## Blocked

- Domain, company mailbox, Gmail connector, social accounts, scheduler, ElevenLabs and Stripe: waiting on the owner (`ops/access-setup.md` Stage B/C). wrenstep.com bought 2026-12-14 (Squarespace Domains, expires 2027-12-14, transfer lock on). Next owner step: Google Workspace mailbox on wrenstep.com.
- Hosting: owner decided this is last.
