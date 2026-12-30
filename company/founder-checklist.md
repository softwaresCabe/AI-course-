# Founder checklist: what only the human founder can do

*These are tasks agents can't or shouldn't do: legal identity, money, contracts, and approvals. Work top to bottom; the order is chosen so nothing blocks later steps. Costs are list-price estimates as of planning and are **(verify)** at signup. Times are hands-on founder time, not waiting time.*

**Total estimate:** about **25–35 founder hours** and about **$2,800–9,500 one-time, typically around $5,000** (mostly legal review, entity, trademark and insurance), plus about **$650/month** in tools once live. The model books $5,000 of one-time launch costs in M1.

---

## Phase 0: Decisions (day 1, ~2 h, $0)

- [ ] **0.1 Read and approve the plan docs:**
  - `business-plan.md`
  - `pricing.md`
  - `unit-economics.md`
  - `operations.md` approval matrix (§4)

  Mark changes inline. *45 min*
- [x] **0.2 Decide the Founding Member deadline (decided 2026-12-14: 1,000 or 90 days):** "first 1,000 **or** 90 days after launch" (recommended, about +$30k over 24 months in the base case) vs. "first 1,000 only" (as originally set). *5 min*
- [ ] **0.3 Confirm the no-paid-ads policy and the paid-ads gate** (`unit-economics.md` §6). *5 min*
- [ ] **0.4 Approve affiliate terms:** 30% recurring on collected revenue; recommended 24-month cap per referred customer; payouts monthly after the 14-day refund window plus 30 days. *10 min*
- [ ] **0.5 Set the launch month and the cash reserve.** We recommend a **$25k reserve** to cover the conservative-case low point. *15 min*
- [ ] **0.6 Decide on EU/UK sales at launch:**
  - (a) Sell worldwide and register for EU VAT (non-Union OSS) and UK VAT from the first sale. As a non-EU seller of digital services to consumers, registration is generally required from the first sale **(verify with an accountant)**.
  - (b) Sell US-first and open the EU/UK once registered.

  *15 min to decide; registrations in Phase 4.*
- [ ] **0.7 Decide entity type** (see 1.3). *15 min*

## Phase 1: Name and legal foundation (week 1, ~5 h, ~$200–2,500)

- [ ] **1.1 Trademark knockout search for "Wrenstep"** (≈ 1–2 h, $0):
  - Search the USPTO trademark database for identical and similar marks in Class 41 (education/training), Class 9 (downloadable software), and Class 42 (SaaS).
  - Search EUIPO/UKIPO if selling in Europe.
  - Do a web search, app-store search, domain availability check, and social-handle availability check.
  - **If there is a close conflict in Class 41, stop and pick another name before buying anything else.**
- [ ] **1.2 Optional: attorney clearance opinion** (≈ 1 h of your time, ~$500–1,500 **(verify)**). Recommended if 1.1 finds similar marks.
- [ ] **1.3 Form the business entity** (≈ 1–2 h, ~$100–600 **(verify)**):
  - **LLC in your home state** is simplest and cheapest if you're not raising money.
  - **Delaware C-corp** (e.g., via Stripe Atlas, ~$500 **(verify)**) if you might raise investment.
  - Add a registered agent if needed (~$0–300/yr **(verify)**).
  - Record the exact legal name. It replaces **[COMPANY LEGAL NAME]** everywhere.
- [ ] **1.4 Get an EIN** from the IRS online. ~15 min, $0. Not needed if Atlas does it for you.
- [ ] **1.5 Open a business bank account** (e.g., Mercury, Relay, or a local bank). ~1 h, typically $0 **(verify)**. Order a debit card for SaaS bills. Turn on 2FA.
- [ ] **1.6 Get a business address** for legal pages, Stripe, and email footers (CAN-SPAM requires a physical postal address). A virtual mailbox costs ~$10–30/mo **(verify)** if you don't want to publish your home address. This becomes **[ADDRESS]**. ~30 min.
- [ ] **1.7 File the trademark application** for "Wrenstep" (word mark), Class 41 at minimum, optionally Class 9/42. ~1 h, **~$350 per class at USPTO (verify current fee)**. Can wait until after launch, but filing early protects priority.

## Phase 2: Domain, email, and handles (week 1, ~3 h, ~$30–150 + domain)

- [ ] **2.1 Buy the domain:** `.com` if available. Consider a defensive `.ai` or `.io`. Standard domains are ~$10–20/yr; `.ai` is ~$70–100/yr **(verify)**; premium domains can cost far more. Enable auto-renew and registrar lock. *30 min*
- [ ] **2.2 Google Workspace** (or similar) for 1 user, ~$7–14/mo **(verify)**:
  - Create aliases `support@`, `billing@`, `privacy@`, `security@`, `hello@`.
  - `support@` becomes **[SUPPORT EMAIL]**.
  - Turn on 2FA everywhere. *45 min*
- [ ] **2.3 Password manager** (1Password/Bitwarden, ~$4–8/mo **(verify)**). Create a shared vault for agent credentials, scoped per role. *20 min*
- [ ] **2.4 Claim social handles** with the same name everywhere, $0:
  - LinkedIn Company Page
  - X
  - YouTube
  - Instagram and TikTok (for Shorts and clips)
  - GitHub organization (Builder track samples)
  - Product Hunt maker profile
  - Reddit account (participation, not ads)

  *1 h*

## Phase 3: Product infrastructure accounts (week 1–2, ~4 h, ~$100–250/mo)

The engineering agent configures these. **You create the accounts, hold the owner role, add billing, and grant the agent scoped access.**

- [ ] **3.1 Fly.io** (decided 2026-12-15, replaces Vercel): create the `wrenstep` app on the existing Fly account (~$7–14/mo), set secrets, deploy, add the domain. Steps: `ops/runbooks/hosting.md`. *30 min*
- [x] **3.2 Database** (done 2026-12-15): Fly Managed Postgres `wrenstep-db`, Developer plan, $4/mo, replaces Neon. Details: `ops/runbooks/hosting.md`.
- [ ] **3.3 Anthropic Console:** *30 min*
  - Create the organization and add billing.
  - Prepay ~$100 initially.
  - Create **separate workspaces/keys** for `production` (tutor + grading) and `agents` (internal work).
  - **Set monthly spend limits:** production $300, agents $1,000 to start.
  - Confirm the commercial data-use terms (no training on API data) for the Privacy Policy.
- [ ] **3.4 ElevenLabs (or chosen TTS)** on a paid plan with a **commercial-use license** (~$22–99/mo **(verify)**). *45 min*
  - Pick **stock or designed synthetic voices** for the 14 personas: warm, crisp, calm, bright.
  - **Don't clone any real person's voice.**
  - Save a copy of the license terms.
- [ ] **3.5 Resend:** create an account (free → ~$20/mo **(verify)**). Verify the sending domain with SPF, DKIM, and DMARC (`p=quarantine` after a week). Use separate streams for transactional and newsletter mail. *30 min*
- [ ] **3.6 Analytics:** PostHog (or Plausible) on the free tier to start. Choose a US or EU region, enable cookie-consent mode for EU visitors, and record it as **[ANALYTICS PROVIDER]** in the Privacy Policy. *20 min*
- [ ] **3.7 Sentry** (free tier), a **help desk** (Help Scout/Plain/Crisp, ~$0–50/mo **(verify)**; must have an API for the support agent), and a **status page** (free). *45 min*
- [ ] **3.8 Affiliate platform:** Rewardful or similar (~$49/mo **(verify)**), or Stripe promotion codes plus a manual sheet until you have more than 20 affiliates. *20 min*

## Phase 4: Stripe (week 2, ~4 h, fees only)

- [ ] **4.1 Activate the Stripe account** with legal entity details, EIN, bank account, identity verification, and the business website (legal pages must be live, even as drafts behind a flag). Statement descriptor: **`WRENSTEP`**. Support email: [SUPPORT EMAIL]. *45 min*
- [ ] **4.2 Branding:** logo, colors, custom domain for Checkout if available. *15 min*
- [ ] **4.3 Create products and prices.** Use these exact names, amounts, and lookup keys. *45 min*

  | Product | Price nickname | Amount | Billing | Lookup key | Notes |
  |---|---|---|---|---|---|
  | **Wrenstep Pro** | **Pro Monthly** | **$29.00 USD** | Recurring, every 1 month | `pro_monthly_usd` | Never discounted |
  | **Wrenstep Pro** | **Pro Annual** | **$199.00 USD** | Recurring, every 1 year | `pro_annual_usd` | Promoted default |
  | **Wrenstep Teams** | **Teams Annual (per seat)** | **$204.00 USD per seat** | Recurring, every 1 year, per-unit quantity | `teams_annual_seat_usd` | Checkout: adjustable quantity, **minimum 3**. Invoices: "send invoice," Net 30. |

  Product description (both): "Practical AI skills in short, hands-on lessons. AI tutor and verifiable certificates included."

  **Tax behavior:** set every price to **exclusive** (tax added at checkout) for the US. Decide with your accountant whether EU/UK prices should be tax-inclusive.

- [ ] **4.4 Create coupons:** *20 min*

  | Coupon name | Type | Value | Duration | Applies to | Limits | ID |
  |---|---|---|---|---|---|---|
  | **Founding Member** | Amount off | **$50.00 USD** | **Once** (first year only; renews at $199) | Wrenstep Pro. The app applies it **only** to `pro_annual_usd` checkouts. | **Max redemptions: 1,000**. Redeem-by: **launch + 90 days** (0.2 approved). Set `FOUNDING_START` to the launch date. | `founding_member` |

  Create **later** (after approval), not now:
  - **Student & Educator:** 40% off, once, annual only.
  - Regional prices: `pro_annual_tier_b_usd` $139, `pro_annual_tier_c_usd` $89, `pro_monthly_tier_b_usd` $20, `pro_monthly_tier_c_usd` $13.
  - Teams volume price: $270. **On hold:** that's above today's $204 list price, so set new tiers first (`pricing.md` §5).

- [ ] **4.5 Customer Portal:** *20 min*
  - Allow **cancel at period end**, update payment method, view invoices, and switch Pro Monthly ↔ Pro Annual.
  - Collect an optional cancellation reason.
  - **Turn OFF retention coupons in the cancel flow** (our policy: clean cancellation).
- [ ] **4.6 Billing settings:** *20 min*
  - Enable Smart Retries for failed payments, plus failed-payment and expiring-card emails.
  - Enable **upcoming-renewal reminder emails for annual subscriptions** **(verify setting name and lead time)**. Match the reminder window chosen in `legal/terms.md`.
  - Enable receipts and refund emails.
- [ ] **4.7 Stripe Tax:** *45 min plus accountant time*
  - Enable it (≈ 0.5% per transaction **(verify)**).
  - Set the origin address.
  - Choose the **product tax code** that best matches online courses/e-learning or electronically supplied services. Pick from Stripe's tax-code list and confirm with your accountant. Don't guess.
  - Turn on **registration threshold monitoring** for US states.
  - If 0.6(a): register for EU VAT (non-Union OSS) and UK VAT and add the registrations in Stripe Tax.
- [ ] **4.8 Radar:** keep the default rules. Add a rule to block payments where the card country mismatches a regional price tier (later, with regional pricing). *10 min*
- [ ] **4.9 Webhooks and API keys:** *15 min*
  - Create a restricted key for the app.
  - Point a webhook at `https://[domain]/api/stripe/webhook` for these events:
    - `checkout.session.completed`
    - `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
    - `invoice.paid`, `invoice.payment_failed`
    - `charge.refunded`
    - `charge.dispute.created`
  - Give the keys to the engineering agent through the password manager.
- [ ] **4.10 Test mode end to end** with the engineering agent: buy monthly, annual, and Founding; refund; cancel; Teams with 3 seats; invoice. *45 min*

## Phase 5: Legal and compliance (weeks 2–4, ~4 h, ~$1,500–4,000)

- [ ] **5.1 Fill in the placeholders** in `company/legal/*`: [COMPANY LEGAL NAME], [ADDRESS], [SUPPORT EMAIL], [DATE], [STATE], provider names and regions. *45 min*
- [ ] **5.2 Lawyer review** of all five legal drafts, plus a **Teams DPA template** and the affiliate agreement. Ask specifically about:
  - state auto-renewal laws (consent checkbox wording, reminder timing, online cancellation);
  - the arbitration vs. courts choice;
  - certificate revocation on refund;
  - EU/UK consumer withdrawal wording;
  - CCPA applicability thresholds.

  Cost ~$1,500–4,000 flat fee **(verify)**. *2 h of your time.*
- [ ] **5.3 Approve the checkout consent copy:** the renewal terms shown next to the buy button, plus the checkbox if counsel recommends it. *15 min*
- [ ] **5.4 Insurance:** get quotes for tech E&O and cyber (~$600–1,500/yr **(verify)**) and bind before launch. *1 h*
- [ ] **5.5 Bookkeeping:** set up software (~$15–50/mo **(verify)**) and engage an accountant for monthly review and sales-tax/VAT filings (~$100–300/mo **(verify)**). *1 h*

## Phase 6: Content and brand approvals (weeks 2–5, ~6 h, $0)

- [ ] **6.1 Approve the 14 teacher personas:** avatar, voice sample, and the "AI teacher" label placement. *1 h*
- [ ] **6.2 Spot-check each course:** watch lesson 1, skim the exam and project, and approve it to publish. Book SME reviewers for the AI Builder track (contractor budget $1,500/mo). *3 h*
- [ ] **6.3 Approve the pricing page and plan comparison copy.** Check that the annual default, the "$16.58/mo billed $199 yearly" wording, the guarantee wording, and the Founding counter are accurate. *30 min*
- [ ] **6.4 Approve lifecycle emails:** welcome, day 1/3/7 nudges, paywall, receipt, annual renewal reminder, win-back. *45 min*
- [ ] **6.5 Approve the help center** (top 15 articles) and the five support macros (`operations.md` §6). *30 min*

## Phase 7: Launch (weeks 5–6, ~5 h, $0–300)

- [ ] **7.1 Approve the launch plan:** date, Product Hunt listing, HN "Show HN" post (Builder track), LinkedIn launch post, waitlist email, affiliate briefing kit. *1 h*
- [ ] **7.2 Sign the first 10–20 affiliates/creators** on the approved terms. *2 h*
- [ ] **7.3 Final go/no-go checklist** with the agents. *1 h*
  - Live-mode purchase of every plan, then refund it.
  - Legal pages published.
  - Analytics events firing (`kpis.md` §2).
  - Spend limits set.
  - Status page up.
  - Support inbox routed.
- [ ] **7.4 Launch day:** post, reply to comments personally, and watch the KPI dashboard. *Full day.*

## Phase 8: Ongoing (every week, ~20 h/week)

- [ ] Monday weekly review, 45 min (`kpis.md` §6).
- [ ] No daily approval windows: approvals are batched into the Monday check-in (`ops/README.md`). Urgent items only in between.
- [ ] B2B calls and pilots (from month 4), ~4 h/week.
- [ ] Monthly: approve affiliate payouts and vendor bills, review the model re-forecast, approve the new course release.
- [ ] Quarterly: legal and policy review, agent permission review, pricing review.

---

## Cost roll-up (one-time, before launch)

| Item | Low | High |
|---|---|---|
| Entity formation + registered agent | $100 | $800 |
| Trademark search (attorney, optional) + USPTO filing (1–2 classes) | $350 | $2,200 |
| Domain(s) | $15 | $200 |
| Lawyer review of legal docs + DPA | $1,500 | $4,000 |
| Insurance (first year, if paid annually) | $600 | $1,500 |
| Misc (design assets, virtual address setup) | $200 | $800 |
| **Total** | **≈ $2,800** | **≈ $9,500** |

Plan on the low-to-middle of this range. The model's $5,000 one-time line assumes this. Monthly tools after launch come to about **$500–800** (`operations.md` §7).
