# How SkillSprint runs day to day

This is the operating system for the company. Claude runs the work on a schedule. The owner checks in once a week and is interrupted only for urgent items. `company/operations.md` describes the agent roles and the full approval matrix. This file is the cadence actually in use, and it overrides the daily approval windows in that doc.

## 1. The idea in one paragraph

Each scheduled run is a fresh Claude session. It starts from nothing, so **this repo is the company's memory.** Every run reads `ops/state.md`, `ops/owner-inbox.md`, the latest check-in and its own runbook, does the work, writes what it did back into `ops/`, and commits. The owner does not need to keep anything in their head or in chat history. Anything that needs the owner is collected into one weekly check-in, except for the short list of urgent items in §5.

## 2. The schedule

Times are in the owner's time zone. Each run sends a push notification to the owner's phone when it finishes with something worth seeing.

### Phase 1: pre-launch (now, until the site is hosted)

| When | Run | Runbook | Owner involvement |
|---|---|---|---|
| Monday morning | **Owner check-in** | `runbooks/weekly-checkin.md` | Read and answer, about 30 min |
| Wednesday | **Build sprint**: the top items in the backlog (`state.md`): new courses, product work, content bank | `runbooks/weekly-build.md` | None |
| Friday | **Growth batch**: next week's posts, video scripts, 2 SEO guides, email drafts, all queued for approval | `runbooks/weekly-growth.md` | None (approved on Monday) |

### Phase 2: live (after hosting and Stripe are switched on)

Everything above, plus:

| When | Run | Runbook | Owner involvement |
|---|---|---|---|
| Every weekday morning | **Daily ops sweep**: support inbox, failed payments, site errors, sign-ups and revenue, post queue | `runbooks/daily-ops.md` | None, unless something in §5 happens |
| First Monday of the month | The check-in adds the **monthly review**: revenue vs model, churn, AI cost, next course to build, pricing readout | `runbooks/weekly-checkin.md` §Monthly | Included in the check-in |

## 3. What the owner does, and how long it takes

| Owner task | When | Time |
|---|---|---|
| Answer the Monday check-in (approve the content batch, make up to 5 decisions) | Weekly | 30–45 min |
| Respond to an urgent ping (§5) | Rarely; target under 2 a month after launch | 5–15 min each |
| Owner-only actions: sign contracts, approve payments out, legal, record anything with their own face or voice | As they come up, batched into the check-in when possible | Varies |

There is **no daily task for the owner.** Daily things (posting, support replies, monitoring) run from pre-approved material:
- **Social posts** are approved in a weekly batch on Monday, then go out daily through a scheduling tool.
- **Support replies** use the approved macros in `company/operations.md` §6. Anything else waits for the next check-in unless it is urgent.
- **Refunds** inside the published policy are processed (once Stripe write access is granted for that); anything outside it is a decision for the owner.

## 4. Decision rules

Every action falls into one of four lanes.

| Lane | Meaning | Examples |
|---|---|---|
| **Do** | Claude does it and reports it in the check-in | Fix bugs and typos; write and validate courses and guides (not publish); draft posts and emails; update docs and the model; answer support from an approved macro; refunds inside policy (once allowed) |
| **Batch** | Claude prepares it with a recommendation; the owner approves in the weekly check-in | Publishing posts, guides and courses; sending newsletters; new support macros; any code change to billing, auth or certificates; tutor model or caps change |
| **Ping** | Claude interrupts the owner now (§5) | Site down, payments failing, security issue, legal or press contact, a chargeback |
| **Owner only** | Claude can draft, never does | Prices and discounts, spending money, contracts, legal text, payments out, paid ads, revoking a certificate, anything posted as the owner personally |

**When the owner doesn't answer:**
- A **Do**-lane item never waits.
- A **Batch** item that is internal and reversible (for example, which course to write next) goes ahead with Claude's stated recommendation after 3 days without an answer. This is noted in the next check-in.
- Anything **outward-facing, money, legal, or Owner only** never defaults to yes. It waits, and is re-raised each week until answered.

## 5. What triggers an urgent ping

Only these. Everything else waits for Monday.

1. The site or sign-in is down, or a deploy broke something customers can see.
2. Payments are failing for multiple customers, or Stripe flags the account.
3. A suspected security or data issue (leaked key, unexpected admin access, abuse of the AI tutor).
4. A legal notice, privacy request with a deadline, press inquiry or partnership offer with a deadline.
5. A dispute or chargeback, or a refund request outside policy over $300.
6. AI spend for the day is over 3x the normal daily average.

## 6. Memory files

| File | What it holds | Who writes it |
|---|---|---|
| `ops/state.md` | Current phase, metrics snapshot, prioritized backlog, open decisions | Every run |
| `ops/decisions.md` | Every owner decision with its date, newest first. Runs must follow it. | Check-in run, after the owner answers |
| `ops/owner-inbox.md` | Requests and ideas from the owner, any time | The owner (by telling any Claude session "add this to the owner inbox") |
| `ops/log.md` | One short entry per run: what was done, what's next | Every run |
| `ops/checkins/YYYY-MM-DD.md` | Each weekly check-in and the owner's answers | Check-in run |

## 7. Safety rails

- Runs only get the connectors they need. Personal accounts connected to the owner's Claude (for example brokerage or market-data connectors) are never attached to company runs.
- No secrets in the repo, in chat, or in these files. Keys live in the cloud environment's secure settings.
- Runs follow `CLAUDE.md`: no fabricated social proof, AI teachers disclosed, no third-party videos, no paid ads without the gate and owner approval.
- Runs never post, send email to customers, spend money, change prices or change legal text unless that exact item was approved, and the approval is recorded in `ops/decisions.md` or the check-in file.
- Every code change must pass `node scripts/build-content.mjs`, `npm run typecheck` and `npm run build` before it is committed.
- Work goes on a branch and a pull request, and CI (`.github/workflows/ci.yml`) must pass. Until the move to production, Claude may merge its own pull requests once CI is green (owner decision 2026-12-14); after launch the owner merges unless a new decision says otherwise.

## 8. Getting more autonomous over time

Lanes can move from Batch to Do using the graduation criteria in `company/operations.md` §4 (for example, support drafts after 4 weeks with 95% approved unedited). The check-in proposes a graduation when the criteria are met; the owner approves it, and it is recorded in `ops/decisions.md`.
