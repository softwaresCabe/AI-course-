# Runbook: Monday owner check-in

Follow `ops/runbooks/_common.md` first.

Goal: one page the owner can read and answer in 30 minutes, on a phone.

## Steps

1. **Gather.**
   - Pre-launch: last week's `ops/log.md` entries, the backlog in `ops/state.md`, items pending approval.
   - Live: also the KPI scoreboard from `company/kpis.md`. Get the numbers yourself: `npm run kpis -- --json` (needs `KPI_DATABASE_URL`), new or rising issues in Sentry project `cabesoftwares/wrenstep` through the Sentry connector, then Stripe. Mark any number you couldn't get as "n/a" with the reason.
   - Live: the course quality report (the `quality` key; see `_common.md` §Learner feedback). Note what last Wednesday's build fixed from it.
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

## 3. Course quality
- Ratings: course, stars (count), % would recommend; exam pass rate. Only courses with data.
- Weakest lessons (up to 5) with their flags, and what the Wednesday build will do about each.
- Most-missed questions: fix the question, or fix the lesson that should teach it.
- New comments: 3–5 short themes, each with a count; quote at most one line per theme. Open problem reports: count, oldest age.
- Fixed since last week: report numbers to close in /admin.
(pre-launch: "No learner data yet.")

## 4. Decisions (max 5)
### D1. <question>
- Options: A / B
- **Recommendation:** A, because ...
- If no answer in 3 days: <goes ahead with A | waits (outward-facing/money/legal)>

## 5. Approve this batch
Reply "approve all", or list the numbers to change.
1. <post / guide / email>: link to the file
...

## 6. This week's plan
- (what the build and growth runs will do)

## 7. Blocked on you (access, accounts, owner-only actions)
- 

## 8. FYI, no action
-
```

## Monthly review (first Monday)

- Revenue, subscribers, churn and refunds against `company/financial-model.csv` base case.
- AI cost per active learner against `company/unit-economics.md`.
- Waitlist demand ranking, and the recommended next course.
- Course quality trend: rating and usefulness per course this month vs last; any course that needs a rewrite rather than fixes.
- Channel results (organic sources) and what to double down on or stop.
- Any lane ready to graduate to more autonomy (`company/operations.md` §4).
