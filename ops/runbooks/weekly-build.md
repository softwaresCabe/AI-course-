# Runbook: Wednesday build sprint

Follow `ops/runbooks/_common.md` first.

1. **Pick work.** Learner feedback comes first, then the backlog:
   - Run `npm run kpis -- --json` and read the `quality` key (see `_common.md` §Learner feedback).
   - **Fix open problem reports** whose fix is clear: wrong or outdated facts, typos, confusing wording on a slide or question. Check the claim before changing anything; if a report is wrong, leave the content and note "dismiss #N" for the owner.
   - **Improve the weakest lesson or two:** read its "what was unclear?" comments and its most-missed questions, then rewrite the confusing slide, add an example, or fix the question (a question most people miss is often ambiguous, or the lesson never taught it). Keep within `content/CONTENT_GUIDE.md`.
   - **UI/UX bug hunt:** follow `ops/runbooks/ui-bug-hunt.md` and fix the worst one or two problems it finds.
   - Then the top unblocked items from the backlog in `ops/state.md`, plus anything from `ops/owner-inbox.md` the owner marked as urgent. Aim for work that fits one run. Split large items, such as a whole course, across runs and note progress.
2. **Do it.**
   - Courses follow `content/CONTENT_GUIDE.md` and must pass `node scripts/build-content.mjs --only <slug> --full` with 0 errors (`--full` checks a `soon` course as strictly as a live one). New courses stay `"status": "soon"` until the owner approves publishing in a check-in.
   - Code changes follow `CLAUDE.md` §Code. Anything touching billing, auth, certificates or data deletion is Batch lane: make the change on the branch and list it in the next check-in for approval.
3. **Verify.** Run the checks in `_common.md` step 4. For user-facing changes, start the app and check the affected pages load, and run `npm run test:ui`.
4. **Record.** Update the backlog, log the run (including the problem report numbers fixed, for the owner to close in /admin, and which flagged lessons were changed so next week can see if the numbers move), commit, push, open or update the pull request.
