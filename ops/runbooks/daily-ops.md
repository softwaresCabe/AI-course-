# Runbook: daily ops sweep (Phase 2, after launch)

Follow `ops/runbooks/_common.md` first. Keep this run short.

1. **Health.** Check the error monitor for new or spiking issues, and that the home page, sign-in and checkout respond. Fix small, safe bugs on a branch (Do lane). Anything customer-visible that is broken now is an urgent ping (`ops/README.md` §5).
2. **Money.** In Stripe (read-only unless the refund permission is granted): new subscriptions, cancellations, failed payments, disputes. Disputes are an urgent ping.
3. **Support inbox.**
   - Answer what matches an approved macro (`company/operations.md` §6), signed "SkillSprint Support" with the AI-assisted footer.
   - Draft replies for everything else and put them in the next check-in, unless the item is urgent under §5.
   - Never promise anything outside published policy.
4. **Post queue.** Confirm today's approved posts went out through the scheduler. Report failures; do not post anything unapproved.
5. **Numbers.** Add today's sign-ups, new paid, churn, AI cost and active learners to the snapshot in `ops/state.md`.
6. **Escalate.** If anything in `ops/README.md` §5 happened, start the summary with "URGENT:" and one line saying what the owner must do.
