# Billing runbook (Stripe)

Owner rule (2026-12-15): users must be able to manage their plan easily, and cancelling is never hidden or annoying.

## How billing works

- **Buy:** `/checkout?plan=…` → Stripe Checkout. The renewal terms (price, how often, how to cancel) show right above the pay button. A user who already has a plan that is still billing is sent to the dashboard instead, so nobody gets billed twice.
- **Manage:** the dashboard has a **Plan & billing** card with the plan, price and renewal date, and plain buttons: **Change plan**, **Invoices & billing**, **Cancel plan**. When cancel is scheduled: **Resume plan**, which works in one click from our dashboard and says the next charge and date. When a payment fails: a warning and **Update card**.
- **Cancel:** "Cancel plan" opens Stripe's cancel confirmation directly (one click, then one confirm). No retention offer and no required survey. Access lasts until the end of the paid period, and the dashboard says so with the date.
- **Plan changes:** monthly to yearly is charged now (prorated). Yearly to monthly, or fewer team seats, takes effect at the end of the paid period.
- **Failed payment:** the subscription goes `past_due`, the user keeps access during Stripe's retries, and the dashboard asks them to update their card. If retries run out, the plan ends.
- **Back from the portal:** the dashboard re-reads the subscription from Stripe, so a change shows at once. Dates are shown in UTC, like Stripe's own pages.
- **Confirmation email:** when a plan starts, and again when someone moves to a different plan, the webhook emails the buyer the plan, renewal date and price, how to cancel, the guarantee and a link to the Terms (`lib/purchase-confirmation.ts`). If the email fails, the webhook returns an error and Stripe tries again. Stripe's own receipt is separate.
- **Webhook:** `/api/stripe/webhook` re-reads each subscription from Stripe (events can arrive out of order) and mirrors it into `subscriptions` and `users`. A user's plan follows their best subscription, so an old canceled one never removes access.

## Setup and test (test mode)

1. Put the test secret key in `.env.local` as `STRIPE_SECRET_KEY` (owner pastes it; never in chat).
2. `npm run stripe:setup` and paste the printed lines into `.env.local`.
3. Install the Stripe CLI once: `brew install stripe/stripe-cli/stripe`.
4. Stop `npm run dev`, then `npm run test:stripe`. It runs every flow above against Stripe test mode with a throwaway customer and deletes it after.
5. Manual pass in a browser (`npm run dev` plus `stripe listen --forward-to localhost:3000/api/stripe/webhook`, using the printed `whsec_` as `STRIPE_WEBHOOK_SECRET`): pay with card `4242 4242 4242 4242`, then try Cancel plan, Resume plan, Change plan and Update card from the dashboard.

## Going live (owner only)

Each step needs the owner. Claude never switches to live mode on its own.

1. **Stripe account activation:** business details, bank account, statement descriptor ("WRENSTEP"), support email and phone on the public business profile. Set the **public business name to Wrenstep**: in test mode customers see "Kevin Cabe sandbox", including in "you authorize … to charge you".
2. **Live setup:** with the live key, `NEXT_PUBLIC_SITE_URL=https://wrenstep.com npm run stripe:setup -- --live --webhook-url https://wrenstep.com/api/stripe/webhook`. The site URL matters: the Terms and Privacy links on Stripe's pages come from it. Put the printed values in the host's env (`STRIPE_SECRET_KEY`, the price ids, `STRIPE_COUPON_FOUNDING`, `STRIPE_PORTAL_CONFIGURATION`, `STRIPE_WEBHOOK_SECRET`).
3. **Stripe Dashboard settings** (Settings → Billing): turn on **receipt emails** (the dashboard promises a receipt after checkout), Smart Retries and the emails for failed payments and expiring cards, turn on receipts and refund emails, and turn on the upcoming renewal reminder for yearly plans.
4. **Payment methods:** Checkout currently offers card, Apple Pay, Cash App Pay, Klarna, Amazon Pay and bank. Only card has been tested. Keep the ones you want (Settings → Payment methods).
5. **Tax:** decide on Stripe Tax (`STRIPE_AUTOMATIC_TAX=1`) before launch.
6. **Match what the Terms promise.** The Terms say customers get these emails, and only Stripe sends them:
   - Settings → Billing → Subscriptions and emails: turn on **Send emails about upcoming renewals**, with a link to manage the subscription, and set **Upcoming renewal events** to **15 days**. California asks for 15 to 45 days before a yearly renewal and 3 to 21 days before a long introductory price ends, so 15 days fits both (Founding Members get both).
   - Settings → Public details: set the Terms URL to `https://wrenstep.com/legal/terms` and the privacy URL to `https://wrenstep.com/legal/privacy`. Then `fly secrets set CHECKOUT_TERMS_CHECKBOX=1 -a wrenstep` adds a required "I agree" box at checkout, and Stripe keeps a record of each acceptance. California requires keeping proof of consent for at least 3 years. Run one test-mode checkout with it on first: it can move Apple Pay and Google Pay lower on the page.
   - Before raising a price, email affected customers 7 to 30 days ahead.
7. **Legal check (owner decision):** California's auto-renewal law (amended July 2025) expects online cancellation (done), a yearly reminder, and notice before an introductory price ends. The Founding price ($149 → $199 in year two) is an introductory price. Have the terms and reminder emails checked before launch.
8. **Refunds:** the 14-day guarantee is handled by hand in the Stripe Dashboard (Payments → Refund), then cancel the subscription.
9. **Smoke test in live mode** with a real card on Pro monthly, then refund and cancel it.

## Tested so far (test mode, 2026-12-15)

Passed: `npm run test:stripe` (all checks), and by hand: pay with 4242 on Checkout, monthly to yearly in the portal ($170 prorated), cancel in the portal (two clicks, no survey or offer), resume.
Not yet tested: Teams paid through Checkout, completing Pro to Teams, yearly to monthly, the Founding price through to payment, 3-D Secure cards, receipt emails, anything in live mode.

## Live Stripe ids (created 2026-12-15)

Not secrets. These go in the host's environment at launch, never in `.env.local` (live ids don't work with a test key). The live webhook (and `STRIPE_WEBHOOK_SECRET`) comes after hosting.

```
STRIPE_PRICE_PRO_MONTHLY=price_1Un222A2GXK7PvEUfVF9ky8F
STRIPE_PRICE_PRO_ANNUAL=price_1Un222A2GXK7PvEUZ9l8v5NH
STRIPE_PRICE_TEAMS_ANNUAL=price_1Un222A2GXK7PvEUNHgAse7C
STRIPE_COUPON_FOUNDING=wrenstep_founding_149
STRIPE_PORTAL_CONFIGURATION=bpc_1Un223A2GXK7PvEUNsgbQOvG
STRIPE_PORTAL_CONFIGURATION_TEAMS=bpc_1Un223A2GXK7PvEUJ0ccEDFf
```

Re-run live setup (updates in place): `NEXT_PUBLIC_SITE_URL=https://wrenstep.com node --env-file=.env.live.local scripts/stripe-setup.mjs --live`
