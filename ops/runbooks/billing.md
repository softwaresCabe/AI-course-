# Billing runbook (Stripe)

Owner rule (2026-12-15): users must be able to manage their plan easily, and cancelling is never hidden or annoying.

## How billing works

- **Buy:** `/checkout?plan=…` → Stripe Checkout. The renewal terms (price, how often, how to cancel) show right above the pay button. A user who already has a plan that is still billing is sent to the dashboard instead, so nobody gets billed twice.
- **Manage:** the dashboard has a **Plan & billing** card with the plan, price and renewal date, and plain buttons: **Change plan**, **Invoices & billing**, **Cancel plan**. When cancel is scheduled: **Resume plan**. When a payment fails: a warning and **Update card**.
- **Cancel:** "Cancel plan" opens Stripe's cancel confirmation directly (one click, then one confirm). No retention offer and no required survey. Access lasts until the end of the paid period, and the dashboard says so with the date.
- **Plan changes:** monthly to yearly is charged now (prorated). Yearly to monthly, or fewer team seats, takes effect at the end of the paid period.
- **Failed payment:** the subscription goes `past_due`, the user keeps access during Stripe's retries, and the dashboard asks them to update their card. If retries run out, the plan ends.
- **Webhook:** `/api/stripe/webhook` re-reads each subscription from Stripe (events can arrive out of order) and mirrors it into `subscriptions` and `users`. A user's plan follows their best subscription, so an old canceled one never removes access.

## Setup and test (test mode)

1. Put the test secret key in `.env.local` as `STRIPE_SECRET_KEY` (owner pastes it; never in chat).
2. `npm run stripe:setup` and paste the printed lines into `.env.local`.
3. Install the Stripe CLI once: `brew install stripe/stripe-cli/stripe`.
4. Stop `npm run dev`, then `npm run test:stripe`. It runs every flow above against Stripe test mode with a throwaway customer and deletes it after.
5. Manual pass in a browser (`npm run dev` plus `stripe listen --forward-to localhost:3000/api/stripe/webhook`, using the printed `whsec_` as `STRIPE_WEBHOOK_SECRET`): pay with card `4242 4242 4242 4242`, then try Cancel plan, Resume plan, Change plan and Update card from the dashboard.

## Going live (owner only)

Each step needs the owner. Claude never switches to live mode on its own.

1. **Stripe account activation:** business details, bank account, statement descriptor ("WRENSTEP"), support email and phone on the public business profile.
2. **Live setup:** with the live key, `npm run stripe:setup -- --live --webhook-url https://wrenstep.com/api/stripe/webhook`. Put the printed values in the host's env (`STRIPE_SECRET_KEY`, the price ids, `STRIPE_COUPON_FOUNDING`, `STRIPE_PORTAL_CONFIGURATION`, `STRIPE_WEBHOOK_SECRET`).
3. **Stripe Dashboard settings** (Settings → Billing): turn on Smart Retries and the emails for failed payments and expiring cards, turn on receipts and refund emails, and turn on the upcoming renewal reminder for yearly plans.
4. **Tax:** decide on Stripe Tax (`STRIPE_AUTOMATIC_TAX=1`) before launch.
5. **Legal check (owner decision):** California's auto-renewal law (amended July 2025) expects online cancellation (done), a yearly reminder, and notice before an introductory price ends. The Founding price ($149 → $199 in year two) is an introductory price. Have the terms and reminder emails checked before launch.
6. **Refunds:** the 14-day guarantee is handled by hand in the Stripe Dashboard (Payments → Refund), then cancel the subscription.
7. **Smoke test in live mode** with a real card on Pro monthly, then refund and cancel it.
