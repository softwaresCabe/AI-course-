# Runbook: Monday owner check-in

Follow `ops/runbooks/_common.md` first.

Goal: one page the owner can read and answer in 30 minutes, on a phone.

## Steps

1. **Gather.**
   - Pre-launch: last week's `ops/log.md` entries, the backlog in `ops/state.md`, items pending approval.
   - Live: also the KPI scoreboard from `company/kpis.md`. Get the numbers yourself: `npm run kpis -- --json` (needs `KPI_DATABASE_URL`), new or rising issues in Sentry project `cabesoftwares/wrenstep` through the Sentry connector, then Stripe. Mark any number you couldn't get as "n/a" with the reason.
2. **Write `ops/checkins/YYYY-MM-DD.md`** using the template below.
3. **Monthly add-on.** If this is the first Monday of the month, add the "Monthly review" section.
4. Commit, push, and finish with the check-in summary. **The owner answers in this same session.**
5. **When the owner answers:**
   - Record each decision in `ops/decisions.md` (newest first, dated, with the owner's words).
   - Mark approved items as approved in the check-in file.
   - Carry out anything approved that this run can do now (for example, queue approved posts once a scheduler is connected).
   - Commit and push again.

## Template

```markdown
# Check-in YYYY-MM-DD

**Needs you:** N decisions, M items to approve. About X minutes.

## 1. Last week in 5 lines
- (shipped, numbers first)

## 2. Scoreboard
| Metric | This week | Last week | Target |
(pre-launch: build progress instead: courses live, guides, content bank size, blockers)

## 3. Decisions (max 5)
### D1. <question>
- Options: A / B
- **Recommendation:** A, because ...
- If no answer in 3 days: <goes ahead with A | waits (outward-facing/money/legal)>

## 4. Approve this batch
Reply "approve all", or list the numbers to change.
1. <post / guide / email>: link to the file
...

## 5. This week's plan
- (what the build and growth runs will do)

## 6. Blocked on you (access, accounts, owner-only actions)
- 

## 7. FYI, no action
-
```

## Monthly review (first Monday)

- Revenue, subscribers, churn and refunds against `company/financial-model.csv` base case.
- AI cost per active learner against `company/unit-economics.md`.
- Waitlist demand ranking, and the recommended next course.
- Channel results (organic sources) and what to double down on or stop.
- Any lane ready to graduate to more autonomy (`company/operations.md` §4).
