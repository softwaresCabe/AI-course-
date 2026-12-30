# Wrenstep unit economics and financial model

*Companion to `financial-model.csv` (24 months × 3 scenarios) and `financial-model.py`, the script that generates the CSV. **Every number here is an assumption or a model output, not a measurement.** Inputs marked **(verify)** are vendor prices to confirm before launch. The finance agent re-runs the model monthly with actuals.*

**Policy built into every scenario: $0 paid advertising.** All CAC comes from organic channels: content production, tools, founder time, affiliate commissions (30% recurring, paid only on revenue collected) and referral credits. Paid ads are a later, gated experiment (§6), and they are **not** included in any scenario.

---

## 1. Variable cost per user

### 1.1 AI tutor: cost per message

Prices are Anthropic API list prices per million tokens (MTok) as of our planning date **(verify on Anthropic's pricing page before launch)**.

| Model (role) | Input | Output | Cache read |
|---|---|---|---|
| `claude-sonnet-5-5` (Pro tutor, first 40 msgs/day) | $2.00 | $10.00 | $0.10 |
| `claude-haiku-5-5` (free tutor; Pro after 40 msgs/day) | $0.10 | $0.50 | ~$0.01 (assumption) |
| `claude-opus-5-5` (certificate project grading) | $4.00 | $20.00 | $0.20 |

**Token assumptions per tutor message:**

| Component | Tokens | Treatment | Cost (Sonnet 5.5) |
|---|---|---|---|
| System prompt + lesson context (script, slides, exercise) | 6,000 | Prompt-cached, read | 6,000 × $0.10/M = $0.0006 |
| Cache write, amortized (1 write per ~6-message session, 1.25× input price) | 6,000 ÷ 6 | Cache write | $0.0025 |
| Conversation history + new question | 1,500 | Uncached input | $0.0030 |
| Answer + light thinking (low effort) | 500 | Output | $0.0050 |
| **Total per message** | | | **≈ $0.011** |

On Haiku 5.5 the same message costs **≈ $0.0006**.

**Per user per month:**

| User type | Assumed usage | AI cost/month |
|---|---|---|
| Free user (MAU) | ~15 Haiku messages (cap 5/day) | ≈ $0.01, plus ~$0.04 hosting/email = **$0.05/free MAU** |
| Pro, average | 75 messages | 75 × $0.011 = **$0.83** |
| Teams seat, average (lower engagement) | 45 messages | **$0.50** |
| Pro, worst case (fair-use limit hit every day) | 40/day Sonnet + 60/day Haiku × 30 days | 1,200 × $0.011 + 1,800 × $0.0006 = **≈ $14.30** |

Even this worst case stays below the Pro annual ($16.58/mo) and monthly ($29) prices. Only a Founding Member ($12.42/mo in year 1) who maxes out the cap **every day** would cost us more than they pay, which is a negligible tail. **The fair-use routing is mandatory, not optional.** Without it, a user at 100 Sonnet msgs/day costs about $33/month.

### 1.2 Grading

One certificate project grading on Opus 5.5 uses 4,000 input tokens (rubric, lesson, answer) and 1,500 output tokens (incl. thinking): 4,000 × $4/M + 1,500 × $20/M = **≈ $0.046 per grading**. Quizzes and exams are auto-graded in code at $0.

Assume 0.6 certificate attempts per active Pro per month × 1.5 gradings per attempt (resubmissions) = **$0.04 per Pro per month**, and $0.02 per Teams seat.

### 1.3 Narration (TTS), amortized per course. This is a fixed cost, not per user.

| Input | Value |
|---|---|
| Narration per course | ~5.5 lessons × 5.5 slides × 75 words ≈ 2,300 words ≈ 13,600 characters |
| Re-renders (edits, voice tuning, freshness updates) | 3× → ~41,000 characters/course |
| TTS price | ~$0.15–0.30 per 1,000 characters on paid plans **(verify with ElevenLabs or the chosen provider)** |
| **Cost per course** | **≈ $6–12**. All 21 catalog courses cost ≈ $130–250 in total. |

Audio is rendered **once** and served from storage or CDN, so learners don't trigger TTS calls. We budget the TTS subscription (~$99/mo, **verify**) in **opex (tools)**. Per paid user that is ≈ $0.13/mo at M12 (base) and ≈ $0.04 at M24.

### 1.4 Hosting, database, email

**$0.20 per paid user per month**, a generous allowance covering:
- Fly.io machines and bandwidth (lesson audio ≈ 4 MB/lesson).
- Fly Managed Postgres storage.
- Resend transactional email.

Platform base fees (Fly.io machines, Fly Managed Postgres plan, Resend plan) are in opex. Free users carry **$0.05/MAU** in total (see 1.1).

### 1.5 Payments (assumption)

| Fee | Rate | Note |
|---|---|---|
| Card processing | **2.9% + $0.30** per charge | Assumption: Stripe standard US card rate **(verify)** |
| Stripe Billing (subscriptions) | **0.7%** of billing volume | **(verify)** |
| Stripe Tax | **0.5%** per transaction where tax is calculated | **(verify)** |
| **Self-serve total** | **4.1% + $0.30 per charge** | |
| Teams (mix of ACH/invoice and card) | **3.5%** blended | Assumption |
| Refunds | **$4.00** lost per refund (processing fees typically not returned, **verify**) | |

### 1.6 Contribution margin by plan (monthly-normalized, base assumptions)

| Per paid seat per month | **Pro monthly** | **Pro annual** | **Founding (yr 1)** | **Teams seat** |
|---|---|---|---|---|
| Revenue | $29.00 | $16.58 | $12.42 | $17.00 |
| AI tutor | $0.83 | $0.83 | $0.83 | $0.50 |
| Grading | $0.04 | $0.04 | $0.04 | $0.02 |
| Hosting/DB/email | $0.20 | $0.20 | $0.20 | $0.20 |
| Payments | $1.49 | $0.70 | $0.53 | $0.60 |
| **Variable cost** | **$2.56** | **$1.77** | **$1.60** | **$1.32** |
| **Contribution** | **$26.44** | **$14.81** | **$10.82** | **$15.68** |
| **Contribution margin** | **91.2%** | **89.3%** | **87.1%** | **92.2%** |

**Blended gross margin** in the model also includes free-user costs and refund fees. It comes to **87.6% (M3) → 89.5% (M12) → 90.0% (M24)** in the base case.

---

## 2. Customer acquisition cost by channel (organic only)

Cash CAC is out-of-pocket spend per new paid customer. Fully loaded CAC adds founder time at an **assumed $75/hour opportunity cost**. Attribution volumes are base-case assumptions for months 6–12.

| Channel | Monthly cash cost (assumption) | Founder time | New paid/month (assumption) | **Cash CAC** | **Fully loaded CAC** | Notes |
|---|---|---|---|---|---|---|
| **SEO + free guides** | ~$1,050 (editor review $600, SEO tool ~$130 **verify**, agent tokens $200, images $120) | 2 h/wk | ~25 | **~$42** | ~$68 | Compounds: older guides keep converting, so CAC falls over time |
| **Founder-led social** (LinkedIn, X, YouTube Shorts; clips cut from lesson renders) | ~$150 (clip/scheduling tools) | 4 h/wk | ~15 | **~$10** | ~$97 | Cheap in cash and expensive in founder time. Agents draft, the founder posts. |
| **Affiliates / creators** | $0 fixed. **30% of collected revenue, recurring**, 24-month cap recommended. | 1 h/wk | ~10 | **$0 upfront**. Lifetime ≈ **$78–94 per customer**, paid as revenue arrives. | same + ~$30 | Monthly: 30% × $29 × Σ0.92ᵏ (24 mo) ≈ $94. Annual: 30% × ($199 + 0.55 × $199) ≈ $93. Founding: 30% × ($149 + 0.55 × $199) ≈ $78. **Payback is immediate by construction.** |
| **Referral** ("give a month, get a month") | Credit ≈ **$20** per referred paid customer (one free month as revenue forgone, blended) | — | ~6 | **~$20** | ~$20 | Credit issued only after the referee passes the 14-day refund window |
| **Communities & launches** (Product Hunt, HN, Reddit, Discord, newsletters via **rev-share only**) | ~$0–300 per launch | Bursty | Spiky | **~$5–15** | varies | No paid sponsorships. Newsletter partners only on affiliate terms. |
| **Free tier subsidy** (applies to every channel) | ~25 signups per paid × ~$0.10 lifetime free cost | — | — | **+$2.50** | +$2.50 | Free tutor on Haiku keeps this negligible |
| **B2B founder-led outreach** (Teams) | Tools ~$50–100 **(verify)** + pilot AI cost ≈ $1/seat/month | 4 h/wk | ~24–36 seats | **~$3–5 per seat** | **~$40–55 per seat** (~$350–450 per account) | Detail in `b2b-playbook.md` |

**Blended organic cash CAC from the model** (growth tools + 50% of content contractors + 25% of agent costs + affiliate commissions + referral credits, divided by new paid seats):

| Scenario | Year 1 | Year 2 |
|---|---|---|
| Base | $24.8k / 844 = **~$29** | $55.1k / 2,481 = **~$22** |
| Conservative | $14.6k / 184 = **~$79** | $23.0k / 626 = **~$37** |
| Aggressive | $63.6k / 2,485 = **~$26** | $186.2k / 8,399 = **~$22** |

Fully loaded with ~10 founder hours/week on growth (~$39k/yr at $75/h), base year-1 CAC is **~$75**.

---

## 3. LTV and payback

**LTV is gross-profit-based:** contribution per month ÷ churn, or, for annual plans, contribution per year ÷ (1 − renewal rate).

| Plan | Base assumption | **LTV** | Conservative assumption | LTV |
|---|---|---|---|---|
| Pro monthly | churn 8%/mo: $26.44 / 0.08 | **$331** | churn 11% | $240 |
| Pro annual | renewal 55%: $177.7 / 0.45 | **$395** | renewal 40% | $296 |
| Founding Member | yr 1 $129.8 + 55% × $395 | **$347** | renewal 40% | $248 |
| Teams seat | renewal 85%, **capped at 3 years**: $188.2 × (1 + 0.85 + 0.85²) | **$484** (uncapped $1,254) | renewal 75%, 3-yr cap | $435 |
| **Blended self-serve** (45% monthly, 55% annual) | | **~$366** | | ~$265 |

**LTV:CAC (base):**
- Cash basis: $366 / $29 ≈ **12.6×**.
- Fully loaded: $366 / $75 ≈ **4.9×**.
- Target: stay above **3×** fully loaded.

**CAC payback (months of contribution needed to recover CAC):**

| Plan | Cash CAC $29 | Fully loaded $75 |
|---|---|---|
| Pro monthly ($26.44/mo) | **1.1 mo** | 2.8 mo |
| Pro annual ($14.81/mo normalized) | 2.0 mo on a P&L basis. **Day 0 on cash** ($199 collected upfront). | 5.1 mo (day 0 on cash) |
| Teams seat ($15.68/mo) | ~0.3 mo | ~3.2 mo (day 0 on cash, annual invoice) |

**Break-even volume:** fixed opex of ~$8.0k/mo (base, M7–12, incl. a $3k founder draw) ÷ ~$16.0 blended contribution per paid seat (M12 ARPU $17.87 × 89.5%) ≈ **500 paid seats**. The base case reaches this in **month 10**.

---

## 4. The 24-month model: structure and formulas

**File:** `financial-model.csv`. Columns: `scenario, month, visitors, signups, free_to_paid_rate, new_paid, churned, active_paid, mrr, arr, cogs, gross_margin, opex, net`. There are 72 rows: 24 months for each of `base`, `conservative` and `aggressive`. All money is USD per month. `gross_margin` and `net` are **dollars**, not percentages.

### 4.1 Formulas (month *t*)

```
visitors_t      = V1 (t=1, launch spike); V2 (t=2); V2·(1+g1)^(t−2) for t≤12; V12·(1+g2)^(t−12) for t>12
signups_t       = visitors_t × signup_rate
new_selfserve_t = signups_t × free_to_paid_rate_t        # paid conversions this month, from all free cohorts (approximation)
new_team_t      = team-seat schedule (B2B, founder-led)
new_paid_t      = new_selfserve_t + new_team_t            # seats
refunds_t       = new_selfserve_t × refund_rate           # within 14-day guarantee; counted in churned
net_new_t       = new_selfserve_t − refunds_t → split: annual = net_new × annual_share; monthly = remainder
founding        = first 1,000 annual buyers pay $149 in year 1, then $199 at renewal
churned_t       = refunds_t + round(monthly_subs_{t−1} × monthly_churn)
                + annual non-renewals (cohorts hitting a 12-month anniversary × (1 − annual_renewal))
                + team non-renewals (seat cohorts at anniversary × (1 − team_renewal))
active_paid_t   = active_paid_{t−1} + new_paid_t − churned_t
mrr_t           = monthly_subs × $29 + Σ annual cohort × price/12 ($149 or $199) + team_seats × $17
arr_t           = mrr_t × 12
cogs_t          = individual paid × (msgs × $/msg + grading) + team seats × (45 × $/msg + $0.024)
                + active_paid × $0.20 hosting + payment fees (4.1% + $0.30 per charge, monthly-normalized; Teams 3.5%)
                + refunds × $4 + free_MAU × $0.05
free_MAU_t      = 0.40 × signups_t + 0.15 × (signups_{t−1} + signups_{t−2}) + 0.03 × older cumulative signups
gross_margin_t  = mrr_t − cogs_t
opex_t          = fixed schedule (below) + affiliate commissions (30% × affiliate share × individual MRR)
                + referral credits ($20 × referral share × net new self-serve)
net_t           = gross_margin_t − opex_t
```

Revenue is **recognized monthly** (annual plans contribute price/12). Cash is better than `net` because annual plans are collected upfront. Cash balances are listed in §5 but are not CSV columns.

### 4.2 Scenario assumptions

| Driver | Conservative | **Base** | Aggressive |
|---|---|---|---|
| Visitors M1 (launch) / M2 | 10,000 / 6,000 | **20,000 / 12,000** | 35,000 / 20,000 |
| Monthly visitor growth M3–12 / M13–24 | 7% / 5% | **11% / 7%** | 15% / 8% |
| Visitor → signup | 4.5% | **6.0%** | 7.5% |
| Free → paid (new paid ÷ signups that month) | 4.0% M1 (waitlist), 2.5% M2–12, 3.0% M13+ | **6.0% M1, 3.5% M2–3, 4.0% M4–12, 4.5% M13+** | 7.0% M1, 5.0% M2–12, 5.5% M13+ |
| Annual share of new self-serve | 55% M1–3, 45% after | **65% M1–3, 55% after** | 70% M1–3, 60% after |
| Monthly-plan churn | 11% | **8%** | 6% |
| Annual renewal | 40% | **55%** | 65% |
| Refunds (14-day) | 6% | **4%** | 3% |
| Team seats added per month | 0 until M5; 6 (M6–9), 12 (M10–12), 25 (M13–18), 35 (M19–24) | **0 until M3; 12 (M4–6), 24 (M7–9), 36 (M10–12), 50 (M13–18), 70 (M19–24)** | 25 (M3–6), 50 (M7–9), 75 (M10–12), 110 (M13–18), 150 (M19–24) |
| Team seat renewal | 75% | **85%** | 95% |
| Tutor msgs per Pro/month; $/msg | 100; $0.014 | **75; $0.011** | 70; $0.010 |
| Share of individual revenue via affiliates (30% commission) | 10% | **15%** | 20% |
| Share of new self-serve via referral ($20 credit) | 6% | **10%** | 14% |
| **Paid advertising** | **$0** | **$0** | **$0** |

### 4.3 Fixed opex schedule ($/month)

| Line | Conservative | **Base** | Aggressive |
|---|---|---|---|
| One-time launch costs (legal review, entity, trademark, design), booked in M1 | 4,000 | **5,000** | 7,000 |
| Tools & SaaS (`operations.md`) | 600 → 900 (M13) | **650 → 900 (M7) → 1,400 (M13)** | 800 → 1,300 → 2,200 |
| AI agent operations (Claude usage for the five agent roles) | 700 → 1,000 | **800 → 1,500 (M13)** | 1,000 → 1,800 → 3,000 |
| Organic growth (SEO tools, design, clip tools, community, launch events; **no ads**) | 500 → 800 | **800 → 1,500 (M13)** | 1,500 → 3,000 → 5,000 |
| Contractors (SME reviewers, editor, designer) | 1,000 → 1,500 | **1,500 → 3,000 (M13)** | 2,000 → 3,500 → 6,000 |
| Professional services & insurance (accounting, legal, E&O/cyber) | 450 → 600 | **500 → 800 (M13)** | 700 → 1,200 |
| Founder draw | 0 → 2,000 (M13) | **0 (M1–6) → 3,000 (M7–12) → 6,000 (M13+)** | 0 → 5,000 (M4) → 8,000 (M13) |
| Part-time staff (support/B2B) | 0 | **0 → 2,500 (M13)** | 0 → 3,000 (M10) → 9,000 (M13) |

---

## 5. Results summary

*Re-run 2026-12-30 with Teams at $17/seat (was $25). Seat volumes are unchanged, so this shows the cost of the lower price without any extra seats it might win.*

| | Conservative | **Base** | Aggressive |
|---|---|---|---|
| Paid seats M12 (of which Teams) | 152 (60) | **747 (216)** | 2,270 (475) |
| MRR M12 / ARR run-rate | $2.8k / $33k | **$13.4k / $160k** | $41.0k / $492k |
| Paid seats M24 (of which Teams) | 634 (403) | **2,625 (903)** | 9,095 (2,013) |
| MRR M24 / ARR run-rate | $11.4k / $136k | **$48.7k / $584k** | $180.5k / $2.17M |
| Revenue Y1 / Y2 | $15k / $86k | **$72k / $364k** | $209k / $1.30M |
| Net Y1 / Y2 | −$30.1k / −$6.7k | **−$15.4k / +$112.5k** | +$12.6k / +$682.6k |
| First month with positive net | M20 | **M10** | M8 |
| Lowest cumulative cash (after launch) | **−$19.3k** (M9) | −$4.4k (M3) | never negative |
| Cash at M24 (before taxes and deferred-revenue considerations) | $17k | **$299k** | $1.42M |
| Blended ARPU M12 | $18.15 | **$17.87** | $18.07 |

**Funding need:** the conservative case troughs at about −$19k, plus pre-launch spend. **Recommend a $25k reserve** before launch. Note that cash includes customer prepayments. Refund exposure on annual plans is limited to the 14-day window, but **don't spend deferred revenue on fixed commitments.**

---

## 6. Paid-ads gate (later experiment; not in any scenario)

Paid advertising is **off by default**. It may be tested only when **all** of the following are true:

1. **Measured organic funnel:**
   - ≥ 8 consecutive weeks of clean event data across visitor → signup → activation → checkout → paid (`kpis.md`).
   - ≥ 300 paid conversions tracked end to end.
   - Refund and chargeback rates measured.
2. **Projected CAC payback < 3 months.** Using measured rates, max allowable CAC = 3 × blended monthly contribution per new paid customer, which is **≈ 3 × $18 ≈ $55** in the base case. The implied **max CPC** = max CAC × the expected paid-visitor → paid rate. At organic-like rates (6% × 4% = 0.24%) that is **≈ $0.13 per click**; even at 1% it is only **≈ $0.55**. Real CPC quotes for the target keywords and audiences must clear this bar **before** spending.
3. **Founder approval** of a written test plan: channel, audience, creative, landing page, tracking, budget.

**Per-test rules:**
- **Hard cap of ≤ $500 per test**, set as a platform-level budget limit, not a reminder.
- At most one test at a time and at most **$1,000/month** total.
- **Kill rule:**
  - Stop at **$250** spent if there are **0 checkouts started**.
  - Stop at **$500** regardless, and **do not repeat** unless measured CAC (including refunds) implies payback < 3 months.
  - Stop immediately if the refund rate on ad-acquired customers is > 2× organic.
- **Scale rule:** only after two consecutive tests pass the payback bar, and then by at most 2× per month.

The honest expectation, given the numbers above, is that paid search/social will **not** clear the bar for a $16.58–29/mo product. Retargeting of pricing-page visitors and highly specific developer keywords are the only plausible candidates.

---

## 7. Sensitivity: the levers that matter most

Each lever is moved **±20%** with everything else held at base. Baseline: **M24 ARR $583.8k; 24-month cumulative net $97.1k.**

| Lever (±20%) | M24 ARR at −20% / +20% | 24-mo cumulative net at −20% / +20% | Swing in cumulative net |
|---|---|---|---|
| **Price realized (ARPU)**: discounts, regional mix, plan mix | $504k / $664k | $39k / $156k | **$117k** |
| **Free → paid conversion** | $494k / $674k | $45k / $151k | **$107k** |
| **Traffic (visitors)** | $494k / $674k | $45k / $151k | **$106k** |
| **Visitor → signup** | $494k / $674k | $45k / $151k | **$106k** |
| **Teams seats sold** | $547k / $621k | $73k / $121k | **$48k** |
| Monthly-plan churn (6.4% / 9.6%) | $604k / $566k | $108k / $87k | $21k |
| Annual share of new paid (44% / 66%) | $588k / $580k | $110k / $86k | $24k (see note) |
| Annual renewal (44% / 66%) | $576k / $591k | $94k / $100k | $7k (mostly lands after M24) |
| AI cost per tutor message | $584k / $584k | $101k / $94k | $7k |
| Affiliate commission volume | $584k / $584k | $100k / $94k | $6k |

**Stress tests:**

| Stress | Effect on 24-mo cumulative net |
|---|---|
| Tutor usage 3× (225 msgs/Pro/month) | $97k → **$70k**. Survivable. |
| Wrong model or no caching (~$0.05/msg) | $97k → **$36k**. M24 COGS goes from $4.8k to $11.5k/mo. |
| Founding offer gets a 90-day deadline | $97k → **~$127k** (+$30k) |

**What this tells us:**
1. **Top-of-funnel × conversion × price are the business.** Traffic, signup rate, free→paid and realized price each move 24-month profit by about $100k+. The weekly operating rhythm (`kpis.md`) is built around these four.
2. **Teams is the biggest "second engine."** ±20% of seats swings about $48k, and seats churn less.
3. **AI cost is not a top lever** *if* routing and caching are in place. It becomes one only if they are misconfigured (stress test). Finance monitors cost per paid user weekly.
4. **Annual share is a cash and retention lever, not a 24-month revenue lever.** Annual's normalized ARPU ($16.58) is lower than monthly ($29), so within 24 months more annual means slightly less recognized revenue. It means **more cash upfront** and better retention beyond month 24, which we only partly model. We keep promoting annual because bootstrapped cash and churn risk matter more than recognized revenue.
5. **Discipline on discounts:** price realized is the #1 lever. Every unapproved discount comes straight out of the most sensitive line.
