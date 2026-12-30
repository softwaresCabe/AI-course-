# Wrenstep business plan

*Owner: COO/CFO (AI agent), approved by the founder/CEO. Version 1.0, December 2026. Companion files: `pricing.md`, `unit-economics.md`, `financial-model.csv`, `kpis.md`, `operations.md`, `b2b-playbook.md`, `founder-checklist.md`.*

> **How to read the numbers.** Every figure here is a **planning assumption or an estimate**, labeled as such. None of them is a measured market statistic. Where an outside figure would help, we give the method and mark the input **"verify"**. The financial projections come from `financial-model.csv`, and its formulas are written out in `unit-economics.md`.

---

## 1. Mission

**Help anyone become useful with AI at work in minutes a day, and prove it.**

The promise on every page: *Learn it in minutes. Use it today. Prove it with a certificate.*

## 2. Problem

1. **Everyone has been told to "use AI," but most people haven't been shown how.** Employees are told to adopt AI tools and get little structured training. Managers can't tell who is actually competent.
2. **Today's options don't fit a working adult's week.**
   - *Free content* (YouTube, vendor academies, blogs) is plentiful but scattered. It isn't sequenced, gives no feedback, and gives no credible proof of skill.
   - *Broad course libraries* (LinkedIn Learning, Coursera, Udemy) offer long, lecture-heavy courses. AI content there goes stale fast because a human instructor has to re-record video.
   - *Cohort courses and bootcamps* run hundreds to thousands of dollars and take fixed weeks out of a calendar.
3. **AI moves monthly and video courses update yearly.** A course recorded 12 months ago often teaches yesterday's interface.
4. **Proof is weak.** Most completion certificates show attendance, not skill. Hiring managers and L&D buyers discount them.

## 3. Solution

Wrenstep is a subscription library of **short (6–12 min), hands-on AI lessons** in two tracks:

| Track | Who | Launch courses |
|---|---|---|
| **AI at Work** | Non-coders: marketers, ops, sales, managers, founders, analysts | 8 (incl. free *AI Quickstart*) |
| **AI Builder** | Developers shipping AI features | 6 |

Seven more courses are listed as "coming soon" with waitlists. We use the waitlists to measure demand before we produce anything (`content/CATALOG.md`).

What makes each lesson different:

- **An AI teacher persona per course.** Each lesson is narrated by a synthetic voice over animated slides, and each course has a named, stylized AI persona. The personas are **always clearly disclosed as AI** (see `legal/ai-disclosure.md`). Because narration is generated from a script, updating a lesson means editing text and re-rendering, which takes **hours, not a re-shoot**.
- **Do-it-now exercises.** Every lesson ends with the learner doing real work in their own AI tool.
- **An AI tutor on every lesson.** It answers questions in context and is grounded in the lesson.
- **Verifiable certificates.** Each requires passing a scenario exam (≥ 80%) and an AI-graded practical project. Every certificate has a public verification URL, and a human reviews any appeal.
- **Teams.** Seats plus an admin progress dashboard, so a manager can see who has actually completed training.

## 4. Market sizing

**Method: bottom-up, with every input stated. These are not reported statistics.** Every input marked *assumption* is a planning estimate to replace with sourced data before any external use (investor or partner). The finance agent owns that task, and the inputs are marked "verify".

### TAM: everyone who could plausibly pay for practical AI upskilling, worldwide

| Input | Value | Basis |
|---|---|---|
| Knowledge workers worldwide | ~1 billion | Order-of-magnitude figure often quoted by analyst firms. **Verify** before external use. |
| Share who need structured AI upskilling in the next 3 years | 50% | Assumption. Most knowledge-work roles are being reshaped by AI assistants. |
| Annual spend per learner on AI skills (individual or employer) | $100 | Assumption. Between free content and a ~$200–400/yr subscription. |
| **TAM** | **≈ $50B / yr** | 1B × 50% × $100. A theoretical ceiling, used only to show the market isn't the constraint. |

Developers add to this (commonly cited estimates put professional developers in the **tens of millions** worldwide, **verify**), but they are mostly already inside the knowledge-worker figure.

### SAM: who we can actually serve with an English, self-serve, card-paid product

| Input | Value | Basis |
|---|---|---|
| English-proficient knowledge workers in markets where self-serve card subscriptions are normal (US, UK, CA, AU, IE, NZ, Nordics/Benelux, plus English-working professionals in EU, India, SE Asia, LatAm) | ~150M | Assumption. Order of magnitude. |
| Share who would pay out of pocket or through a team budget for AI training in a given year | 10% | Assumption. |
| Blended annual price | $150 | Assumption: mix of $199 annual, $29 monthly and regional pricing. |
| **SAM** | **≈ $2.25B / yr** | 150M × 10% × $150 |

### SOM: what we can realistically capture in 24 months

We take this from our own funnel model, not from a share of SAM:

| Scenario | Paid seats at month 24 | ARR at month 24 | Share of SAM |
|---|---|---|---|
| Conservative | ~630 | ~$175k | < 0.01% |
| Base | ~2,600 | ~$670k | ~0.03% |
| Aggressive | ~9,100 | ~$2.36M | ~0.1% |

**Takeaway:** in the first two years the constraint is **distribution and conversion**, not market size. The plan therefore focuses on funnel execution.

## 5. Customer segments

| # | Segment | Job to be done | How they find us | What they buy | Priority |
|---|---|---|---|---|---|
| 1 | **"AI-curious professional"** (marketer, ops, PM, analyst, recruiter, 25–50) | "Stop feeling behind; save 3–5 hours a week; show my boss I can do this" | Search, LinkedIn posts, shared certificates, friends | Pro annual | **Primary** |
| 2 | **Developer shipping AI features** | "Ship a reliable LLM feature this sprint: RAG, agents, evals" | Search, X/GitHub/dev communities, newsletters | Pro annual/monthly | **Primary** |
| 3 | **Team lead / L&D / ops leader** (10–500-person company) | "Get my team using AI safely and measurably without a 6-month program" | Outbound, LinkedIn, employees who already use Wrenstep | Teams (3–50 seats) | **Secondary in year 1, primary in year 2** |
| 4 | **Career switcher / job seeker** | "Prove AI skills on my résumé" | Search, LinkedIn, certificate shares | Pro monthly | Opportunistic |
| 5 | **Founder / solo operator** | "Automate my busywork" | Social, communities | Pro | Opportunistic |

**Beachhead:** segments 1 and 2 in English-speaking markets, reached through organic search and founder-led social. Teams growth starts bottom-up from individual subscribers ("3+ people at the same company domain").

## 6. Business model

The full rationale is in `pricing.md`.

| Plan | Price | Includes |
|---|---|---|
| **Free** | $0 | Full *AI Quickstart* course, lesson 1 of every course, 5 AI tutor messages/day, free guides |
| **Pro** | **$29/mo** or **$199/yr** (annual promoted, "$16.58/mo") | All courses, AI tutor (fair use ~100 msgs/day), all certificates, new courses monthly |
| **Teams** | **$17/seat/mo billed annually** ($204/seat/yr), min 3 seats | Pro for every seat plus an admin progress dashboard and invoice billing |
| **Founding Member** | **$149 first year** (then $199/yr) | Pro annual. Limited to the first 1,000 annual members. |
| **Guarantee** | 14-day money-back | Offered instead of a free trial |

**Revenue engine:** free → Pro conversion, with annual plans promoted for cash and retention, and Teams added on top for larger, stickier contracts.

**Margin structure** (detail in `unit-economics.md`): variable cost per paid user is about **$1.60–2.60/month**, mostly payment fees plus about $0.85 of AI tutor and grading. Contribution margin is about **87–94%** by plan.

## 7. Competition and moat

Competitors are described qualitatively. Any price we quote is in `pricing.md` and marked "verify".

| Alternative | Model | Strength | Where we win |
|---|---|---|---|
| Free content (YouTube, blogs, vendor academies from AI labs and big tech) | Free | Free, abundant, often authoritative | Sequencing, hands-on exercises with feedback, AI tutor in context, verifiable certificate, a 10-minute format |
| LinkedIn Learning | Subscription, often bundled with Premium; enterprise licenses | Distribution, huge library, LinkedIn profile integration | Depth and freshness on AI specifically, hands-on grading, lower price |
| Coursera Plus / Coursera courses | Subscription or per-certificate; university and company-branded certificates | Brand-name credentials, long programs | Short practical lessons, monthly updates, price |
| Udemy (marketplace + Personal Plan + Business) | Per-course with frequent discounts, plus a subscription | Huge catalog, low price per course | Consistent quality, freshness, tutor, verification |
| Cohort courses (e.g., Maven-style) | $hundreds–$thousands per cohort | Live expert, community | 1–2 orders of magnitude cheaper, on-demand |
| Internal L&D / vendor-led training | Custom | Tailored | Off-the-shelf, measurable, live in a day |

**Honest moat assessment:** at launch our moat is **weak**. Content can be copied and AI makes production cheap for everyone. We build defensibility through:

1. **Update velocity as a system.** Script-to-narration production plus AI agents lets us refresh any lesson within days of a product change. We publish a visible "last updated" date per lesson.
2. **A credible certificate.** Practical, AI-graded projects with human appeal, public verification, and revocation for misconduct. Credibility builds over time and is hard to fast-follow.
3. **Distribution assets:** SEO guide library, email list, certificate shares on LinkedIn (a viral loop), and the affiliate/creator network.
4. **Learning data.** Which exercises predict completion and certificate pass rates. This lets us improve lessons faster than competitors.
5. **Cost structure.** A solo founder plus AI agents gives a fixed cost base well under $25k/month in year 2 (base case), so we can profitably serve price points incumbents can't match.
6. **Teams relationships.** Annual contracts and an admin dashboard create switching costs.

## 8. Go-to-market summary

**Policy: no paid advertising by default.** All acquisition in the plan and financial model is **organic**: content, SEO, founder-led social, communities, launches, a referral program, affiliates/creators paid **30% recurring commission only on revenue collected**, and founder-led B2B outreach. Paid-ad spend is **$0 in every scenario**.

| Phase | Months | Focus | Key actions |
|---|---|---|---|
| Pre-launch | M-2 to M0 | Waitlist | Landing page + waitlist; free *AI Quickstart*; 20 SEO guides; 30 founder posts; recruit 10–20 affiliate creators; Founding Member pre-announcement |
| Launch | M1 | Spike | Product Hunt, Hacker News (Builder track), LinkedIn launch post, email the waitlist, creator affiliates go live, Founding Member $149 |
| Compound | M2–M6 | SEO + social + referral | 8–12 guides/month, a 60-second clip per lesson for LinkedIn, X and Shorts, "give a month, get a month" referral, certificate share prompts, waitlist-driven new courses |
| Teams | M4+ | Bottom-up B2B | Detect 3+ users on the same company domain → founder outreach; 30-day pilots (`b2b-playbook.md`) |
| Scale | M7–M24 | Systematize | Regional pricing, more affiliates, partnerships (bootcamps, communities, newsletters via **rev-share only**), year-2 part-time human support/AE |

### Paid-ads gate (later experiment, not in the plan)

Paid ads can only be tested once **all** entry conditions are met. Each test is **capped at ≤ $500**, needs founder approval, and is subject to a kill rule. Full criteria are in `unit-economics.md` §6.

- **Entry gate:** we have a measured organic funnel (≥ 8 weeks of clean event data, ≥ 300 paid conversions tracked end to end), and the **projected CAC payback is < 3 months**, using measured conversion rates and real quoted CPCs.
- **Per-test cap:** $500 hard spend cap. At most one test at a time.
- **Kill rule:** stop at $250 if there are zero checkouts started. At $500, stop and do not repeat unless measured CAC implies payback < 3 months.

## 9. AI-native organization design

The company is **one human plus five AI agent roles.** Agents do the work and the founder approves anything that faces the outside world. Detail is in `operations.md`.

| Role | Who | Owns |
|---|---|---|
| **CEO / founder** | Human | Strategy, pricing, approvals of outward-facing actions, B2B calls, partnerships, final say on content quality and legal |
| **Curriculum agent** | Claude | Course outlines, lesson scripts, slides, exercises, quizzes, exams, narration renders, freshness updates |
| **Engineering agent** | Claude (coding agent) | Product, infra, analytics instrumentation, tutor/grader prompts and evals, security fixes |
| **Growth agent** | Claude | SEO guides, social clips and posts (drafts), email lifecycle, referral/affiliate ops, experiment analysis |
| **Support agent** | Claude | Inbox triage, replies from approved macros, refunds within policy, bug reports, Teams onboarding help |
| **Finance & ops agent** | Claude | Stripe reconciliation, weekly KPI pack, AI cost monitoring, model updates, vendor bills, compliance calendar |

**Human contractors (part-time, as needed):** subject-matter reviewers for each course (accuracy pass before publish), a lawyer (legal review), and an accountant (bookkeeping review, sales-tax filings). **Year 2 (base case):** a part-time human for support escalations and B2B onboarding (~$2.5k/month in the model).

**Operating principles:**
1. A human approves every outward-facing action until a category has earned autonomy (see the approval matrix in `operations.md`).
2. Everything is written down: agents work from versioned docs and checklists in this repo.
3. Metrics drive the weekly cadence (`kpis.md`).
4. Disclose AI everywhere it matters. Never impersonate a real person.

## 10. Twelve-month milestones (base case)

M1 = public launch month. Planning assumption: Q1 2027. The figures are base-case model outputs and become targets, not promises.

| Month | Product / content | Growth | Paid seats (end of month) | MRR | Monthly net |
|---|---|---|---|---|---|
| M0 (pre-launch) | 14 courses live, tutor + certificates working, Stripe live, legal pages published | Waitlist ≥ 2,000 (target), 20 guides, 10+ affiliates signed | — | — | (setup costs) |
| **M1** | Launch | ~20k visitors, ~1,200 signups | **~69** | **~$1.3k** | ~-$8.4k (incl. ~$5k one-time launch costs) |
| **M3** | +2 courses (first waitlist winners) | Referral program live | **~116** | **~$2.1k** | ~-$2.6k |
| **M6** | 20 courses; Teams dashboard v1 | First ~36 team seats; regional pricing test | **~253** | **~$4.6k** | ~-$0.5k |
| **M9** | 23 courses; lesson freshness SLA of ≤ 14 days after major product changes | Monthly net close to break-even (positive in M10) | **~460** | **~$8.3k** | ~-$0.5k |
| **M12** | ~26 courses (14 + 1 per month minimum) | ~34k visitors/mo, ~2k signups/mo, ~216 team seats | **~747** | **~$13.4k** (≈ $160k ARR) | ~+$3.9k |

Base-case 12-month totals: revenue ≈ **$72k**, cumulative net ≈ **-$15k** (low point of cash about -$4.4k in M3, plus pre-launch spend). The **conservative** case needs about **$19k of cumulative funding** (its cash low point) before turning positive around M20. **Recommendation: keep a $25k cash reserve before launch.**

## 11. Key risks and mitigations

| # | Risk | Likelihood | Impact | Mitigation | Early-warning metric |
|---|---|---|---|---|---|
| 1 | **Free alternatives are "good enough"** (vendor academies, YouTube) | High | High | Compete on sequencing, hands-on feedback, tutor, verified certificates, freshness. Make the free tier genuinely useful so it's our top-of-funnel, not the competitor's. | Free→paid < 2.5% for 8 weeks |
| 2 | **"AI teacher" feels cheap or untrustworthy** | Medium | High | High production bar, human SME review before publish, prominent and proud AI disclosure, excellent writing, track user ratings per lesson | Lesson rating < 4.2/5; refund reasons mention "AI voice" |
| 3 | **Content goes stale** | High | Medium | Freshness owner (curriculum agent), monthly audit, visible "last updated", principles over menu paths (`CONTENT_GUIDE.md`) | Lessons > 90 days since review; stale-content tickets |
| 4 | **AI cost blowout** (tutor abuse, wrong model, no caching) | Medium | Medium | Daily caps, smart routing (Sonnet → Haiku after 40 msgs/day), prompt caching, a per-user cost dashboard, alerts at $X/day | AI cost/paid user > $2/mo; any user > $10/mo |
| 5 | **Tutor or grader errors** (hallucination, unfair grade) | Medium | High (certificate credibility) | Lesson-grounded prompts, eval suite run before every prompt or model change, human appeal path, conservative grading rubric | Appeal rate > 5%; overturn rate > 20% of appeals |
| 6 | **Certificate fraud** (paste someone else's work, impersonation) | Medium | Medium | Per-attempt randomized scenarios, similarity checks, revocation policy, verification shows name + date + course only | Duplicate-submission flags |
| 7 | **Platform dependency** (Anthropic, TTS vendor, Stripe, Vercel) | Low–Med | High | Thin abstraction over the LLM and TTS providers, exported audio stored in our own storage, documented fallback vendors, data backups | Vendor incidents per month |
| 8 | **Solo-founder bandwidth / key person** | High | High | Agents carry execution, strict weekly cadence, approval batching (2 windows/day), runbooks; year-2 part-time hire | Approval queue > 48h; founder hours on support > 3h/week |
| 9 | **Legal/regulatory** (auto-renewal laws, privacy, AI transparency rules, consumer refunds, sales tax) | Medium | Medium–High | Lawyer review of drafts, clear auto-renew consent and reminders, easy online cancel, DPA for Teams, Stripe Tax, AI disclosure page | Chargeback rate > 0.5%; regulator/consumer complaints |
| 10 | **Organic-only growth is slower than planned** | Medium | High | Many organic channels at once (SEO, social, affiliates, referral, B2B outreach), an experiment cadence, and the gated paid-ads test as a later option | Visitors < 70% of plan for 4 consecutive weeks |
| 11 | **AI-search reduces SEO click-through** | Medium | Medium | Build owned audience (email, certificates, community), get content cited by AI search answers, social-first distribution | Organic CTR trend |
| 12 | **Copyright and IP on AI-generated content** (protection of AI-assisted works may be limited) | Medium | Low–Med | Human authorship and editing on every lesson, documented editorial process, trademark the brand, terms protect the platform | — |

---

## Appendix: decisions this plan assumes the founder will make

1. Approve the **no-paid-ads policy** with the gated test (§8).
2. Approve **adding a deadline** to the Founding Member offer: first 1,000 **or** 90 days after launch, whichever comes first. In the base case, without a deadline the offer stays open until about month 22 and costs about **$30k** of cumulative net profit over 24 months (see `pricing.md`).
3. Approve the **affiliate terms**: 30% recurring on collected revenue, recommended 24-month cap per referred customer.
4. Approve the **$25k pre-launch cash reserve**.
5. Pick the **launch month** and confirm the entity and jurisdiction (`founder-checklist.md`).
