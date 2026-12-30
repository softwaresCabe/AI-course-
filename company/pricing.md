# Wrenstep pricing

*The CEO set the pricing. This doc records it, explains the reasoning, defines the fences between plans, and proposes how we test it. Any competitor price quoted here is marked **(verify)**: confirm it on the competitor's site before using it in public copy or a sales conversation.*

---

## 1. The plans

| | **Free** | **Pro** | **Teams** |
|---|---|---|---|
| **Price** | $0 | **$29/month** or **$199/year** (annual promoted: "$16.58/mo, billed $199 yearly, save 43%") | **$17/seat/month, billed annually** ($204/seat/yr), **minimum 3 seats** |
| **Launch offer** | — | **Founding Member: $149 for the first year** (then $199/yr) for the **first 1,000 annual members** | Founding pricing does not apply. A pilot is available instead (see `b2b-playbook.md`). |
| **Courses** | Full *AI Quickstart* course + **lesson 1 of every course** | **All courses**, both tracks | All courses for every seat |
| **New courses** | Lesson 1 of each new course | **New courses monthly** | Same as Pro |
| **AI tutor** | **5 messages/day** | Fair use **~100 messages/day** | Same as Pro |
| **Exercises & quizzes** | In free lessons | All | All |
| **Certificates** | *AI Quickstart* certificate only | **All certificates** (exam + graded project), verifiable URL, LinkedIn add | All certificates |
| **Free guides / newsletter** | Yes | Yes | Yes |
| **Admin dashboard** | — | — | **Seat management, progress and completion by person and course, certificate list, CSV export** |
| **Billing** | — | Card via Stripe, self-serve cancel | Card or invoice (ACH/wire), annual |
| **Support** | Help center + email (2 business days) | Email (1 business day) | Priority email (4 business hours), onboarding call |
| **Guarantee** | — | **14-day money-back** on first purchase and on annual renewals | 14-day money-back on the initial invoice |

**No free trial.** The free tier plays the role of a trial: one complete course plus the first lesson of every course is enough to judge quality. The 14-day guarantee handles the rest of the risk-reversal.

---

## 2. Rationale

### 2.1 Anchoring against the market

Competitor models, described qualitatively. All prices **(verify)**:

| Competitor | Model | Indicative price (verify) | How we position against it |
|---|---|---|---|
| **LinkedIn Learning** | Subscription for individuals, often bundled with LinkedIn Premium. Enterprise licenses. Broad library across all skills. | ~$40/mo monthly or ~$20/mo billed annually **(verify)** | "AI-only, hands-on, updated monthly, for less." Our $199/yr is in their annual range but AI-specialized with a tutor and graded certificates. |
| **Coursera Plus** | Annual or monthly subscription to a large catalog with university and company-branded certificates. Also per-course and per-certificate purchases. | ~$59/mo or ~$399/yr **(verify)** | "Half the price, a tenth of the time per lesson." Their certificates carry brand-name weight, and ours carry *proof of practical work*. |
| **Udemy** | Marketplace where individual courses have list prices but are frequently discounted. Personal Plan subscription. Udemy Business for teams. | Courses often ~$10–20 on sale; Personal Plan ~$20–30/mo **(verify)** | We don't compete on price per course. We compete on consistency, freshness and a tutor. Udemy is the "cheap but uneven" anchor that makes $16.58/mo for curated, current content feel fair. |
| **Pluralsight / DataCamp / similar tech-skills subscriptions** | Subscriptions aimed at developers and data people. Team plans. | ~$15–45/mo depending on plan and billing **(verify)** | The Builder track competes here. Our edge is AI-engineering focus and production patterns. |
| **Cohort courses (e.g., Maven-style)** | One-off, live, multi-week. | ~$300–2,000+ per course **(verify)** | "Same practical outcomes, on-demand, for the price of one dinner a month." |
| **Free vendor academies / YouTube** | Free | $0 | Free is the real competitor. Our free tier must be **better than** free alternatives for a first experience, and Pro sells structure, feedback and proof. |

**Why $29 monthly.** It sits in the normal range for an individual professional-learning subscription, below the LinkedIn and Coursera monthly anchors (verify). It is high enough to make annual look like an obvious deal, since annual works out to 43% off.

**Why $199 annual, promoted.**
1. **Cash:** a $199 prepayment covers the cost of acquiring that customer immediately. This funds a bootstrapped company with no paid ads.
2. **Retention:** learners study in bursts. Monthly subscribers cancel between bursts, while annual subscribers come back for the next course.
3. **Price perception:** "$16.58/mo" sits next to "$29/mo", which works as a strong anchor without discounting the monthly plan.

**Why $17/seat/month annual for Teams (owner decision 2026-12-15, was $25).** At $25 a company paid more for Teams ($300/seat/yr) than for separate Pro plans ($199), while invoicing and CSV export weren't built yet. At $204/seat/yr Teams costs about the same as Pro, plus one bill, seat management and a progress dashboard. It needs roughly 50% more seats than $25 to earn the same, at an estimated ~92% margin. Revisit for new customers once invoicing and CSV export ship. The 3-seat minimum keeps one- and two-person "teams" on Pro and makes the smallest Teams deal $612/yr. A single learner still never pays less through Teams.

**Why a 14-day money-back guarantee instead of a free trial.**
- Trials attract tire-kickers who binge and leave. In education the core value (the content) can be consumed during a trial.
- Card-on-file trials create accidental-renewal complaints and chargebacks.
- A guarantee keeps the purchase decision clean, and the free tier already lets people sample.
- A guarantee is a strong conversion message: "Try everything. If it's not for you, one email gets your money back."
- Abuse control: one refund per person/card; certificates earned under a refunded purchase are revoked (`legal/refund-policy.md`).

**Why Founding Member $149.**
- It creates launch urgency and early cash, and it rewards the people who take a chance on a new product.
- It is $50 off year 1 only and renews at $199. This keeps the long-term price intact. Implemented as a Stripe coupon (`founder-checklist.md`).

> **Recommendation for the founder: add a deadline.** In the base-case model, "first 1,000 annual members" isn't reached until about **month 22**, so the offer effectively becomes the standard annual price for almost two years. Running it as **"first 1,000 members or 90 days after launch, whichever comes first"** keeps the urgency real. The model shows it adds about **+$30k** to 24-month cumulative net profit (base case). This is test #2 below if the founder prefers to measure it first.

### 2.2 Value metric

We charge **per learner (seat)**, not per course or per AI message. Learners understand it, and it matches the value: one person's skills. AI usage is fenced only by a fair-use cap, which protects margins without making learners count messages.

---

## 3. Packaging and feature fences

The fences are designed so **Free shows quality, Pro sells completeness, and Teams sells management.**

| Fence | Free | Pro | Teams | Why this fence |
|---|---|---|---|---|
| Course access | 1 full course + lesson 1 of all | All | All | Lesson 1 everywhere means every SEO landing page leads to a playable lesson |
| Tutor | 5/day (Haiku-class model) | ~100/day fair use (Sonnet-class model, routed to Haiku after 40/day) | Same as Pro | The tutor is the "aha" moment, so free users get a taste and paid users get abundance |
| Certificates | *AI Quickstart* only | All | All | One free certificate seeds viral sharing on LinkedIn |
| Exam attempts | 3 per 24h on the free course | 3 per 24h per course | Same | Limits brute-forcing |
| Downloads (slides PDF, prompt templates) | Prompt templates in free lessons | All | All | Templates are a strong upgrade hook |
| Admin dashboard, seat management, invoices | — | — | ✓ | The core of what Teams buyers pay for |
| SSO/SAML, LMS export (SCORM/xAPI), custom courses | — | — | **Not at launch.** Roadmap, "Enterprise: contact us" | Don't build enterprise features before demand is proven |

**Fair-use policy (tutor):** about 100 messages/day per learner. After 40/day, responses route to a faster, lower-cost model. At 100/day the tutor pauses until the next day, and a friendly message explains why. Automated or scripted use is prohibited (`legal/terms.md`). The worst-case cost per heavy user is about **$14/month**. That is still below the Pro annual ($16.58/mo) and monthly ($29) prices (`unit-economics.md`).

---

## 4. Regional pricing (proposed, from month 4)

The goal is to unlock demand in lower-income markets without cannibalizing core markets.

| Tier | Example countries (indicative) | Annual price | Monthly price |
|---|---|---|---|
| A (list) | US, CA, UK, IE, AU, NZ, Western/Northern Europe, Singapore, Israel, Gulf states | $199 | $29 |
| B (−30%) | Eastern & Southern Europe, Chile, Uruguay, Mexico, Malaysia, South Africa | $139 | $20 |
| C (−55%) | India, Indonesia, Philippines, Vietnam, Pakistan, Nigeria, Kenya, Egypt, Brazil, Colombia, Argentina | $89 | $13 |

**Rules:**
- **Annual first.** Launch regional pricing on annual only, and add monthly once fraud and refund rates are known.
- **Eligibility** requires both of the following:
  - IP geolocation shows the regional price.
  - The **card's issuing country must match the tier** at checkout. Stripe gives us card country; on a mismatch, Checkout falls back to list price.
- **Implementation:** separate Stripe Prices per tier (e.g., `pro_annual_tier_b_usd`), shown in USD first. Local currencies come later via Stripe multi-currency prices.
- **Kill or adjust rule:** if more than 15% of tier B/C purchases come from VPN-like mismatches, or the refund/chargeback rate is more than 2× tier A, tighten the rules.
- Teams is **not** regionally priced at launch.

---

## 5. Discounting rules

1. **Never discount the monthly plan.** All promotions apply to annual. This protects the anchor.
2. **No stacking.** One discount per purchase. Founding, regional, student, partner and seasonal discounts don't combine.
3. **Standing discounts (pre-approved):**
   - Founding Member: −$50 in year 1 (coupon, max 1,000 redemptions).
   - Students, educators, nonprofit staff: 40% off annual ($119) with verification (school email or proof). Founder approves the verification method.
   - Regional pricing per §4.
4. **Seasonal:** at most **one** sale per year (e.g., late November), **≤ 30% off annual**, at most 7 days. No fake countdowns. Announce real end dates and honor them.
5. **Win-back:** cancelled monthly users may get **one** offer of annual at $159 (−20%) within 30 days of cancellation. This is never shown inside the cancel flow, to keep cancellation clean and compliant (see `legal/terms.md`).
6. **Affiliates and partners:** affiliates earn commission, and their audiences get **no** extra discount by default. A partner code of up to 15% off annual is allowed with founder approval.
7. **Teams volume:**

   | Seats | Price per seat per year | Approval |
   |---|---|---|
   | 3–24 | $204 (list) | None needed |
   | 25–99 | $270 (−10%) | Founder |
   | 100+ | Custom, floor $225 (−25%) | Founder |
   | 2-year prepay | Additional −5% | Founder |

   **Don't quote these volume tiers yet.** They were set against the old $300 list price, so they're above today's $204. New tiers need an owner decision.

8. **Price changes for existing customers:** give at least 30 days' notice by email. Annual subscribers keep their price until renewal.
9. **No per-deal discounting by agents.** Agents may only apply the standing discounts above. Anything else needs founder approval.

---

## 6. Pricing experiments, prioritized

**A note on statistical power.** In the base case we get ~700–2,000 signups/month in year 1 at ~4% conversion. To detect a 20% relative lift in free→paid we'd need roughly **10,000 signups per arm**, which takes months. So:
- (a) We favor **high-traffic decision points** such as pricing-page views.
- (b) We use **revenue per visitor (RPV)** as the primary metric, so conversion and price changes are captured together.
- (c) We accept **larger minimum detectable effects** (≥ 25–30%).
- (d) We run **one pricing test at a time**, for at least 2 full weekly cycles.

Every test is randomized at the anonymous-visitor level and sticky by cookie and account. Anyone who sees a price can buy at that price. Every test has a written pre-registration: hypothesis, metric, minimum detectable effect, duration and kill rule.

| Priority | Experiment | Hypothesis | Variants | Primary metric | Guardrails | Success = | Earliest start |
|---|---|---|---|---|---|---|---|
| **1** | **Annual-default pricing page** | Preselecting annual and showing "$16.58/mo" raises annual mix without hurting conversion | A: toggle defaults to monthly. B: toggle defaults to annual with the per-month equivalent shown. | Annual share of new paid; RPV (cash, 30-day) | Checkout conversion; refund rate | Annual share +10 pts with RPV ≥ control | Launch (M1) |
| **2** | **Founding Member deadline** | A real deadline (90 days) increases launch-period annual conversions | Sequential: cap only (launch weeks 1–2) vs cap + visible deadline (weeks 3+). Or geo-split. | Annual conversions/week; 24-mo revenue projection | Refund rate; complaints | ≥ +20% annual conversions/week vs pre-deadline baseline | M1 |
| **3** | **Free tutor allowance** | More free tutor messages increases activation and conversion more than it costs | 3/day vs 5/day (control) vs 10/day | Free→paid within 30 days; activation (lesson completed day 1) | AI cost per signup ≤ $0.25 | Conversion lift ≥ 15% at ≤ $0.10 extra cost per signup, **or** 3/day shows no drop (then save cost) | M2 |
| **4** | **Guarantee vs card-required 7-day trial** | A trial converts more visitors to paying, but retention and refunds may be worse | A: 14-day guarantee (control). B: 7-day free trial, card required, with reminder email 2 days before charge. | 60-day net revenue per pricing-page visitor (after refunds and trial cancels) | Chargeback rate < 0.5%; support tickets | B beats A on 60-day RPV by ≥ 15% with chargebacks < 0.5%. Otherwise keep the guarantee. | M4 (after the baseline is stable) |
| **5** | **Monthly price point** | Monthly price is mostly an anchor, so $35 may raise annual mix and RPV without hurting volume | Monthly $25 vs $29 (control) vs $35. Annual fixed at $199. | RPV (60-day); annual share | 60-day retention of monthly; refund rate | Choose the price with the highest 60-day RPV, provided the difference is ≥ 10% and holds for 4 weeks | M6 |

Ideas for later: Teams 3-seat minimum vs 5; lessons 1–2 free vs lesson 1 only; regional tier depth; "Pro + Teams admin for 1 manager" upsell; a lifetime deal (**not recommended**, because it caps LTV and attracts deal-seekers).
