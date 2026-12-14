# Company state

Updated by every run. Last update: 2026-12-14 (setup session, continued).

## Phase

**Phase 1: pre-launch.** The site is built but not hosted. No customers, no revenue.

## Snapshot

| Item | Now |
|---|---|
| Live courses | 14 (76 lessons) |
| Coming-soon courses (waitlist) | 7 |
| SEO guides | 8 |
| Content bank (approved social posts) | 0 approved; drafts in `marketing/` |
| Teacher voice audio | Not generated (browser voice fallback) |
| Hosting, Stripe live, email sending | Not set up (owner decided: last) |
| CI (GitHub Actions) | Content check, typecheck, lint, build on every pull request and on `main` |
| Unattended-run permissions | Allow rules in `.claude/settings.json` (2026-12-14) |

## Open decisions for the owner

1. AI model for tutor and grader: keep Claude Opus 5.5 (best quality, about 2x the modeled cost) or switch to Sonnet 5.5. Recommendation: Sonnet 5.5 for the tutor, Opus 5.5 for project grading.
2. Founding Member offer limit: 1,000 members or 90 days, whichever comes first, with a live "spots left" page. Recommendation: yes.
3. Affiliate terms (30% recurring for up to 12 months) and referral credit ($29 each, max 12 a year). Recommendation: approve both.
4. MCP course teaches MCP SDK v2 (current stable) with a v1 note. Recommendation: keep.
5. Company name: "SkillSprint" has a live identical US mark (Class 42, skill-building platform) and a same-name course seller. See `company/name-check.md`. Owner chose to rename (2026-12-14); shortlist in `company/name-check.md`, waiting on the owner's pick.

## Backlog (top = next)

1. Founding Member page with a live spots counter (needs decision 2).
2. Generate teacher voice audio (needs an ElevenLabs key; see `ops/access-setup.md`).
3. Next courses from the coming-soon list, in this order until waitlist data exists: AI Safe at Work, AI for Leaders (both help B2B), AI for Sales, AI Presentations & Visuals, Inference Cost, Fine-tuning with LoRA, ML Foundations.
4. Content bank: 30 days of approved posts and video scripts ready for launch.
5. Live-check code samples that call real APIs (Builder courses) once a test key is available.
6. Automated end-to-end test in the repo (sign-up, lesson, quiz, upgrade, certificate).
7. Launch prep from `marketing/launch-plan.md`.

## Blocked

- Phone notifications for the Claude app: owner to turn on (`ops/access-setup.md` step 3).
- Domain, company mailbox, Gmail connector, social accounts, scheduler, ElevenLabs and Stripe: waiting on the owner (`ops/access-setup.md` Stage B/C). Domain waits on decision 5 (name).
- Hosting: owner decided this is last.
