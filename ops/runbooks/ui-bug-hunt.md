# Runbook: UI/UX bug hunt

Part of the Wednesday build sprint (`weekly-build.md` step 1). The goal is to find what a learner would trip over
before they do, the way the sign-up error that squashed the email box (Dec 2026) should have been caught.

`npm run test:ui` already blocks every pull request on the mechanical problems: pages that fail to load, JS errors,
sideways scrolling, squashed or collapsed form fields and buttons, critical accessibility problems, and sign-up forms
that break after an error. This hunt is for what a script can't judge.

1. **Run it with screenshots.** `npm run build && UI_SCREENSHOTS=all npm run test:ui`. Every page and every sign-up
   error state is saved to `.ui-check/` at desktop (1280×800) and phone (390×844) size. Read the "Warnings" list at
   the end: small tap targets and similar things that don't fail CI yet.
2. **Look at the screenshots** (open them as images), phone first. For each, ask:
   - Can I tell what this page is for and what to do next? Is the main button obvious?
   - Is anything cut off, overlapping, misaligned, too small to read or tap, or low in contrast?
   - After an error, is the message clear, close to the field, and can I fix it and try again?
   - Does anything look broken, empty, placeholder-ish or inconsistent with the rest of the site (`marketing/brand.md`)?
3. **Walk one flow by hand** in a real browser, rotating each week: sign-up and first lesson, a lesson quiz and the AI
   coach, pricing to checkout (test mode only, `DEV_FAKE_BILLING=1`), the dashboard and resume, certificate exam.
   Try the unhappy paths too: wrong answers, empty submits, a slow or failed request, a very long name, browser back.
4. **Fix the worst one or two** that fit the run, smallest safe change. For each fix, **add a check to
   `scripts/ui-check.mjs`** that fails without the fix, so it can't come back. Billing, auth, certificates and data
   deletion stay Batch lane (see `weekly-build.md`).
5. **Record** the rest in `ops/state.md` under the backlog with a one-line description and the screenshot name, and
   say in the run summary what was found and fixed.

Keep it cheap: screenshots are local files, no paid services, no extra scheduled runs.
