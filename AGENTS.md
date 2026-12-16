<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Wrenstep project map

- The live application is in `app/`, `components/` and `lib/`. Historical source material is in `legacy/`. Edit course sources under `content/` and regenerate `lib/generated/` with `npm run content`.
- Check learning permissions on the server through `lib/access.ts`. Subscription access statuses live in `lib/entitlements.ts`. Billing also checks for unfinished or suspended subscriptions before starting checkout.
- Stripe synchronization lives in `lib/billing.ts`. Customer creation lives in `lib/stripe.ts` and referral credits in `lib/referrals.ts`. Preserve per-recipient idempotency and the credit ledger when changing referrals.
- Quiz completion uses `lib/learning.ts` and server-side grading. Certificate attempts reserve capacity through `lib/attempts.ts`. Keep AI calls outside database transactions. A retry with the same submission ID must recover its result.
- Use `transaction` from `lib/db.ts` for related writes. Await all queries inside its callback. New numbered SQL files under `db/migrations/` must work on both existing PostgreSQL databases and new PGlite databases.
- Run `npm run content:check`, `npm run typecheck`, `npm run lint` and `npm run test:e2e` for learner flow changes. The learner suite uses simulated billing and grading. For Stripe changes, `npm run test:stripe` uses a test key and temporary customers. Run the two suites separately from any dev server using the same embedded database.
