# Runbook: Wednesday build sprint

Follow `ops/runbooks/_common.md` first.

1. **Pick work.** Take the top unblocked items from the backlog in `ops/state.md`, plus anything from `ops/owner-inbox.md` the owner marked as urgent. Aim for work that fits one run. Split large items, such as a whole course, across runs and note progress.
2. **Do it.**
   - Courses follow `content/CONTENT_GUIDE.md` and must pass `node scripts/build-content.mjs --only <slug>` with 0 errors. New courses stay `"status": "soon"` until the owner approves publishing in a check-in.
   - Code changes follow `CLAUDE.md` §Code. Anything touching billing, auth, certificates or data deletion is Batch lane: make the change on the branch and list it in the next check-in for approval.
3. **Verify.** Run the checks in `_common.md` step 4. For user-facing changes, start the app and check the affected pages load.
4. **Record.** Update the backlog, log the run, commit, push, open or update the pull request.
