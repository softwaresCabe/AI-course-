# Runbook: Friday growth batch

Follow `ops/runbooks/_common.md` first.

Everything this run makes is a **draft for Monday's approval**. Nothing is posted or sent.

1. **Plan.** Use `marketing/content-calendar-30d.md`, `marketing/social-playbook.md` and `marketing/seo-plan.md`. Check last week's results if analytics are connected.
   - **Use learner feedback** (`npm run kpis -- --json`, `quality` key): lead with the lessons learners rate most useful and the courses with the best ratings; turn "what was unclear?" comments and most-missed questions into posts, short videos and guides that answer those exact confusions (they are what real learners get stuck on).
   - Feedback shapes the *topic*, never the *proof*: no quotes, star ratings, counts or "learners say" claims in drafts unless the owner has approved that exact use in `ops/decisions.md`. A real, approved testimonial needs the learner's permission too.
2. **Make next week's batch** in `marketing/queue/YYYY-MM-DD/`:
   - 5–7 short-video scripts (60 seconds, one quick skill each, taken from an existing lesson so it is accurate).
   - 3–5 LinkedIn posts for the owner's account and 3–5 for the company page.
   - 2 SEO guides in `content/guides/` (validator must pass), from the SEO plan's priority list.
   - The weekly newsletter draft, if the newsletter is running.
   - Optional: up to 5 B2B outreach drafts for named companies. Never named individuals' personal data beyond their public work role; the owner sends these.
3. **Index the batch.** Write `marketing/queue/YYYY-MM-DD/README.md`: a numbered list (number, channel, title, file) so the owner can approve by number on Monday.
4. **Rules.** `marketing/brand.md` voice; no fabricated social proof, results or numbers; AI teachers disclosed; no paid promotion.
5. **Record.** Log the run, commit, push, open or update the pull request.
