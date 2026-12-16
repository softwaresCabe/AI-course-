# Steps every scheduled run follows

1. **Load memory.** Read, in order: `CLAUDE.md`, `ops/README.md`, `ops/state.md`, `ops/decisions.md`, `ops/owner-inbox.md`, the newest file in `ops/checkins/`, and the last 10 entries of `ops/log.md`.
2. **Respect decisions.** `ops/decisions.md` wins over any other doc. If two docs disagree and no decision settles it, pick the safer option and raise it in the next check-in.
3. **Stay in your lane.** Use the lanes in `ops/README.md` §4. Never post, email customers, spend, change prices or legal text unless the exact item is approved in `ops/decisions.md` or a check-in file.
4. **Check before committing.** For any change to code or content: `node scripts/build-content.mjs` (0 errors), `npm run typecheck`, `npm run build`, and `npm run test:e2e` plus `npm run test:ui` for code changes.
5. **Write memory back.**
   - Update `ops/state.md`: the backlog, metrics snapshot and open decisions.
   - Add one entry at the top of `ops/log.md`: date, run name, what was done, what's next, anything blocked.
   - Move handled items in `ops/owner-inbox.md` to its "Done" section, with a note.
6. **Commit and push** on the run's branch, and open or update a pull request to `main` titled `[ops] <run> <date>`.
7. **Finish with a short summary.** First line: whether the owner needs to do anything. If nothing, say so plainly.

## Learner feedback (all runs)

Once the site is live, every run reads the course quality report: `npm run kpis -- --json` (the `quality` key: per-course and per-lesson numbers, `weakestLessons`, `newComments`, `openReports`, most-missed questions). It is the same data as `/admin` → Course quality, computed by `lib/quality.mjs`.
- **Comments and ratings are private.** Never put a learner's email, name or id in any file. Quote a comment only in `ops/` files, trimmed to what matters. Never quote one in marketing, and never publish a rating, star average or count unless the owner approves that exact use in `ops/decisions.md`. Never invent or round up a rating.
- **Small samples are noise.** Only act on a flag (the thresholds in `lib/quality.mjs` already require a minimum sample). Before launch the report is empty; say "no learner data yet" and move on.
- Problem reports are closed by the owner in `/admin` (Fixed / Dismiss), since runs have read-only database access. When a run fixes one, list its report number in the log so the owner can close it.

If a needed connector or key is missing, do the rest of the work, record the blocker in `ops/state.md` under "Blocked", and include it in the next check-in. Never stand in for missing data with made-up numbers.
