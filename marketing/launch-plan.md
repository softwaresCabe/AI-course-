# SkillSprint 90-day go-to-market plan

**Constraint:** bootstrapped, 100% organic. **There's no paid advertising in this plan** (see §10, Paid ads policy). We grow through short-form video, LinkedIn, SEO, email, community, referrals, affiliates (paid only on revenue), partnerships and founder-led B2B outreach.

**Related docs:** `brand.md` (positioning), `social-playbook.md` (how we post), `short-video-scripts.md` (S01–S30), `linkedin-posts.md` (L01–L20), `content-calendar-30d.md` (day by day around launch), `email-sequences.md`, `seo-plan.md`.

---

## 1. Timeline at a glance

| Phase | GTM days | Calendar (`content-calendar-30d.md`) | Goal |
|---|---|---|---|
| **0. Foundations** | Days 1–14 (weeks 1–2) | n/a | Waitlist live, assets built, tracking working, handles reserved |
| **1. Free-tier soft launch and waitlist push** | Days 15–28 (weeks 3–4) | Calendar days 1–14 | Free tier (AI Quickstart + lesson 1s + guides) open; grow the waitlist and email list |
| **2. Public launch** | Days 29–42 (weeks 5–6) | Calendar days 15–28 | Founding Member offer opens to everyone (waitlist gets 48h early access on days 27–28); Product Hunt on day 29 |
| **3. Compound** | Days 43–90 (weeks 7–13) | Calendar days 29–30, then a monthly calendar | Certificate loop, referrals, affiliates, SEO, Teams pilots |

**Launch Day = GTM Day 29 = Calendar Day 15** (schedule it for a Tuesday).

---

## 2. Phase 0: Foundations (Days 1–14)

**Waitlist page (`/founding`), live by Day 3**
- Headline: "Practical AI skills in 10-minute lessons. Join the Founding 1,000."
- Sub: "Founding Members get their first year of Pro for $149 (standard: $199/year). Open to the first 1,000 annual members or for 90 days after launch, whichever comes first. Waitlist members get 48-hour early access. Free tier opens soon."
- Form: email (required), first name, track interest (Work / Builder / Both), role (dropdown). Nothing else.
- After signup: a thank-you page with a **waitlist referral link** ("Move up: each friend who joins gets you early access to the AI tutor beta"). Keep this reward non-monetary and honest.
- Waitlist email: a confirmation plus a "what to expect" email (reuse W1 copy, adapted).

**Tracking (must be done before any content goes out)**
- [ ] UTM conventions from `social-playbook.md` §5 in a shared sheet, plus the `/s/<id>` short-link redirects
- [ ] Privacy-respecting analytics on the site, with cookie consent where required
- [ ] Events: `waitlist_join`, `signup`, `lesson_start`, `lesson_complete`, `checkout_start`, `purchase` (plan, price), `refund`, `certificate_earned`, `cert_add_to_linkedin`, `cert_verify_view`, `referral_sent`, `referral_converted`
- [ ] First-touch UTM stored on the user record at signup (for attribution of revenue by channel)
- [ ] Weekly dashboard (one page): §9 targets vs. actuals

**Content buffer before Phase 1**
- 10 videos recorded and edited (S01, S04, S05, S06, S10, S14, S16, S19, S21, S27; all free lessons so the CTAs work on day one)
- 6 LinkedIn posts drafted (L01, L02, L04, L05, L06, L10)
- 8 guides live (`content/guides/`), indexed in Search Console, sitemap submitted
- Email sequences loaded and tested end-to-end (`email-sequences.md`)

**Certificate loop QA**
- Earn a test certificate → "Add to LinkedIn" pre-fills the certification fields correctly → the verify page loads fast, shows the skills, and has a clear "Earn this certificate: start free" CTA with `utm_medium=cert-share`.
- Verify pages: noindex by default (learner privacy) unless the learner opts in to a public profile.

**Accounts and legal**
- Brand-name trademark knockout search and domain confirmation (see `brand.md` header)
- Terms for: the Founding Member offer, the money-back guarantee, the referral program, the affiliate program, and any giveaway
- Affiliate platform chosen (one that supports recurring commissions and payout holds)

---

## 3. Phase 1: Free-tier soft launch and waitlist push (Days 15–28)

- **Open the free tier on Day 15**: AI Quickstart, lesson 1 of every course, all guides. A free account (email) is required to save progress and earn the AI Quickstart certificate.
- Daily short-form video (calendar), founder LinkedIn daily, company page 4×/week.
- **Email:** everyone who signs up gets the welcome sequence (W1–W5); waitlist members get pre-launch updates.
- **Community seeding begins** (§5): answer questions, no links unless allowed.
- **Founder build-in-public:** weekly "what we shipped / what we learned" on LinkedIn and X.
- **First certificates:** personally email the first 50 people who earn the AI Quickstart certificate. Thank them, ask for feedback, and invite them (not pressure them) to share.
- **Day 27 (calendar Day 13): waitlist early access opens** for Founding Member (48 hours before public).

---

## 4. Phase 2: Public launch (Days 29–42)

### Launch Day checklist (Day 29, Tuesday)
- 00:01 PT: Product Hunt goes live (Product Hunt's day runs on Pacific time)
- 07:00 ET: launch email to the whole list (C1 adapted as "We're live")
- 08:00 ET: founder LinkedIn post (L07 from the company page; the founder reshares with a personal story)
- Throughout: X thread (Builder angle), short-form video "We're live" built from S01's format, community posts *only where rules allow launch announcements*
- All day: the founder and team reply to every comment within 30 minutes

### Founding Member offer
- **Offer:** $149 for the first year of Pro annual (standard $199). Available to **the first 1,000 annual members or for 90 days after launch, whichever comes first.** Renewal terms stated clearly at checkout and in the receipt.
- **Close date:** Launch Day (GTM Day 29) + 90 days = **GTM Day 119**, which is after this 90-day plan ends, so the offer stays open all plan long unless the 1,000 cap is hit first. Announce the exact close date on Launch Day and **never extend it or reopen it.** (Waitlist early access on Days 27–28 doesn't start the clock.)
- **Scarcity is real:** show a live counter of spots remaining *and* the close date on `/founding` (a real database count). Post milestones (250 / 500 / 750 / 900) only when they're true. Final reminders go out 7 days and 1 day before the close date, or at 900 members.
- Includes everything in Pro, plus a "Founding Member" badge on the verify page and an invite to a monthly founder Q&A.
- The 14-day money-back guarantee applies.

### Product Hunt plan
- **Prep (Days 15–28):** create the upcoming launch page; ask our community to *follow the launch page if interested* (allowed); prepare the gallery (5 images: hero, a lesson player with the AI teacher, an exercise, a certificate + verify page, the course catalog), a 45-second demo video, and a tagline ("Practical AI skills in 10-minute lessons, with verifiable certificates").
- **Maker's first comment:** who we are, why AI teachers (disclosed), what's free, the Founding offer, and a specific question we want feedback on.
- **Rules we follow:** we **never ask anyone to upvote**, never use vote rings, purchased votes or freshly created accounts, and never message people with a direct "go upvote" link. We tell our audience "we're on Product Hunt today, and we'd love your feedback in the comments." That's honest and within the spirit of the platform's rules.
- **Hunter:** optional. Self-hunting is fine.
- **Success metric:** signups and Founding purchases with `utm_source=producthunt`, not rank.

### Launch-window outreach
- 40 personal messages from the founder to friendly operators, creators and engineers, asking them to *try lesson 1 and reply with feedback*. No asks to share or upvote.
- Newsletter swaps and mentions (§6) scheduled for Days 29–35.

---

## 5. Community seeding (ongoing, rules-first)

**Principles**
1. **Read the rules and the sidebar before posting anything.** Many communities ban self-promotion or allow it only in specific threads or days. When in doubt, message the moderators first and ask.
2. **Contribute first.** Aim for about 9 useful contributions (answers, worked examples, corrections) for every 1 post that mentions SkillSprint, and only where self-mention is allowed.
3. **Always disclose:** "I work on SkillSprint" in any post or comment that mentions us.
4. **Teach in the post.** Our posts contain the full value (the prompt, the formula, the code). A link is optional context, never the point.
5. **Never:** multi-post the same text across communities, use sockpuppet accounts, DM people who didn't ask, or reply to unrelated threads with links.

**Where (verify each community's current rules first)**

| Community type | Examples | How we participate |
|---|---|---|
| Reddit, work audience | r/ChatGPT, r/PromptEngineering, r/excel, r/googlesheets, r/marketing, r/sales, r/projectmanagement | Answer questions with complete solutions. Self-promo only where explicitly allowed (some subs have designated threads; r/excel is strict about solution quality, which suits us). |
| Reddit, builders | r/LocalLLaMA, r/webdev, r/typescript, r/Python, r/MachineLearning, r/learnmachinelearning | Share free, useful artifacts (e.g. an open-source eval starter repo from `evals-guardrails`) only where allowed; webdev-style subs often limit showcases to specific days. |
| Hacker News | Show HN | Only for something people can try for free with no signup wall: e.g. "Show HN: a 40-line agent loop explained step by step" or an open-source RAG starter. Never ask for upvotes. Founder answers comments personally. |
| Indie Hackers | Build-in-public posts | Revenue and learning updates, with honest numbers. |
| Slack/Discord communities | Ops, RevOps, marketing, product and dev communities the team already belongs to | Help in `#ai`/`#tools` channels; promote only in `#promotions`/`#show-and-tell` where they exist. |
| LinkedIn Groups | Role-specific groups | Low priority; post only native-value posts. |

**Weekly community quota (from Day 15):** 15 helpful answers, at most 2 self-mentions (where allowed), and 1 piece of feedback logged per community.

**Our own community** (Discord or Circle) opens on Day 15: `#start-here`, `#wins`, `#certificates`, `#prompt-library`, `#ask-ai-at-work`, `#ask-builders`, `#pro-office-hours`. A human team member hosts a weekly 30-minute live "Sprint Hour" (screen-share a skill, answer questions).

---

## 6. Partnerships and affiliates

### 6.1 Affiliate program (performance-based: we pay only on revenue)

**Who:** creators, newsletter writers, career coaches, Maven/cohort instructors, bootcamp alumni communities, productivity YouTubers, consultants who run AI workshops.

**Terms (proposed; CEO to approve before Day 20):**
| Term | Value |
|---|---|
| Commission | **30% recurring** of net revenue (after refunds, taxes and chargebacks) for the first **12 months** of each referred customer's subscription. Applies to Pro monthly, Pro annual, Founding Member, and Teams. |
| Attribution | Last affiliate click, **60-day cookie**, plus a unique coupon-free tracking link. Self-referrals aren't eligible. |
| Payout | Monthly, **net-45** (so the 14-day refund window and chargebacks clear first). $50 minimum balance; it rolls over until reached. |
| Ineligible traffic | Paid search ads bidding on our brand or misspellings; any paid ads using our name or trademarks; coupon/deal/cashback sites (unless approved in writing); spam, cold DMs, unsolicited email; incentivized signups; fake reviews; misleading claims (income, job guarantees, "accredited certification"). |
| Disclosure | Affiliates must disclose the relationship clearly (e.g. "affiliate link," "#ad") under FTC endorsement guidance and each platform's branded-content rules. |
| Assets we provide | Short videos (from S01–S30, with AI disclosure kept intact), carousel PDFs, email swipe copy, logo kit, the Founding offer details, a monthly "what's new" brief. |
| Termination | We can end participation for violations; earned, valid commissions are still paid. |

**Recruitment target:** 40 active affiliates by Day 90 (active = at least 1 referral). Process: shortlist 150 → personalized outreach (5/day) → onboarding call for the top 20 → a private affiliate Slack/Discord channel.

**Affiliate outreach DM (LinkedIn/email):**
> Hi {{first_name}}, I've been reading your posts on {{specific_topic}}. Your {{specific_post}} was exactly the kind of practical AI advice your audience seems to act on. We built SkillSprint: 10-minute, hands-on AI lessons with verifiable certificates (the teachers are AI personas and we disclose it everywhere). We're opening an affiliate program at 30% recurring for 12 months. If it's a fit, I'll set you up with free Pro access so you can judge the lessons first. No obligation to promote anything you don't like. Interested?

### 6.2 Partnerships (no money changes hands, or revenue-share only)

| Partner type | Offer | Target by Day 90 |
|---|---|---|
| **Newsletters** (AI, marketing, ops, dev) | Swap: we feature their newsletter in ours, they feature a SkillSprint guide or free lesson. Or an affiliate deal. | 8 swaps |
| **Career coaches and outplacement firms** | A free "AI Quickstart for job seekers" kit (it's our free course plus a certificate); affiliate terms for Pro | 5 partners |
| **Bootcamps and university career centers** | Graduates get AI Quickstart (free) and an alumni affiliate link | 3 partners |
| **Automation/AI tool communities** (Zapier/Make/n8n-style ecosystems, prompt-library sites) | Co-created templates and guides; listed in their community or partner directories where available | 3 listings |
| **Professional associations** (marketing, ops, HR) | A free member webinar "AI at Work in 45 minutes" (live, a human host) plus a member landing page | 3 webinars |
| **Coworking spaces and founder communities** | A lunch-and-learn (virtual or in person) | 4 sessions |

---

## 7. Referral program: "Give a month, get a month"

**Mechanics (live on Day 29):**
- Every member, free or paid, has a referral link at `/refer`.
- **Reward:** when the friend subscribes to any paid plan (Pro monthly, Pro annual, Founding Member or Teams), **both people get a $29 account credit**, worth one month of Pro monthly.
- **Friend's credit:** applied to their next charge (monthly: their second month is free; annual or Founding: it comes off their first renewal). It's a credit on a paid plan, not a free trial, so it's consistent with our no-trial policy.
- **Referrer's credit:** applied to their next payment. If they're on the free plan, it sits in their account and applies to their first paid plan.
- **Abuse rules:** both credits are reversed if the friend is refunded under the 14-day guarantee; no self-referrals; one reward per new paying customer; a cap of 12 credits ($348) per referrer per year; credits have no cash value.
- **Where it shows up:** post-certificate screen ("Share your certificate + give a friend a month"), the dashboard, email CE1/CE2, the monthly newsletter footer.
- **Metric:** referral share rate, referral conversion rate, and the % of new paid members from referrals (target 10% by Day 90).

---

## 8. B2B: Teams pilot outreach (founder-led)

**ICP:** W2 managers and founders at companies of 20–300 people in marketing agencies, SaaS, professional services and e-commerce. Champion titles: Head of Ops, Head of Marketing, VP People/L&D, CTO (for the Builder track).

**The "Free AI Baseline" pilot** (no free trial of paid features; consistent with our pricing):
1. The whole team takes **AI Quickstart**, which is free for everyone anyway, within 2 weeks.
2. We run a 30-minute live kickoff (a human host) and a 30-minute wrap-up.
3. We send the champion a short summary: how many started, completed and earned the certificate (from the free accounts the learners linked with their company email, and only with the learners' consent), plus 3 recommended role-specific courses.
4. Close: convert to **Teams** ($25/seat/month billed annually, min 3 seats) for the dashboard and every course. The standard 14-day money-back guarantee applies.

**Volume:** 15 personalized outreach messages/day, 4 days/week, from Day 29. Target 15 pilots started and 4 paid Teams accounts by Day 90.

**Outreach sequence (LinkedIn connection + email; personalize line 1 every time):**
- **Touch 1 (Day 0):**
  > Subject: AI training your team will actually finish
  >
  > Hi {{first_name}}, {{personal_line: a recent post, a hire, a launch}}. A quick question: is getting the team consistently good with AI on your list this quarter? We run SkillSprint, 10-minute hands-on AI lessons (writing, spreadsheets, meetings, automation, and a developer track) with verifiable certificates. Our pilot is simple: your team takes our free AI Quickstart course over 2 weeks, we run a 30-minute kickoff, and you get a completion summary plus a recommended next course per role. It doesn't cost anything, and there's nothing to install. Worth a 15-minute call?
- **Touch 2 (Day 4):** one useful thing, no ask: the "never paste" carousel (L03) as a PDF for their team handbook.
- **Touch 3 (Day 10):** "Closing the loop. If AI upskilling isn't a priority right now, no worries. Should I check back next quarter?"

Then the Teams lead nurture sequence (`email-sequences.md`, T1–T3) for anyone who engages or fills in the `/teams` form.

---

## 9. Weekly targets (organic only)

These are planning assumptions. **Recalibrate at the end of week 4 and week 8** using the real funnel rates. Cumulative numbers unless noted.

| Week | Days | Waitlist | Free accounts | Paid members (Pro + Founding) | Teams (pilots / paid) | Certificates earned / shared to LinkedIn | Affiliates active | Content shipped (videos / LI posts / guides) |
|---|---|---|---|---|---|---|---|---|
| 1 | 1–7 | 300 | n/a | n/a | n/a | n/a | n/a | 0 / 3 / 8 live |
| 2 | 8–14 | 800 | n/a | n/a | n/a | n/a | 5 recruited | 0 / 5 / 8 |
| 3 | 15–21 | 1,500 | 600 | n/a | n/a | 60 / 15 | 10 | 6 / 9 / 10 |
| 4 | 22–28 | 2,500 | 1,500 | n/a | 2 pilots | 180 / 50 | 15 | 12 / 18 / 12 |
| 5 | 29–35 | (closed into list) | 4,000 | 250 | 4 / 0 | 350 / 100 | 20 | 18 / 27 / 14 |
| 6 | 36–42 | | 5,500 | 360 | 6 / 1 | 500 / 150 | 24 | 24 / 36 / 16 |
| 7 | 43–49 | | 6,500 | 420 | 8 / 1 | 650 / 195 | 27 | 30 / 45 / 18 |
| 8 | 50–56 | | 7,500 | 480 | 9 / 2 | 800 / 240 | 30 | 36 / 54 / 20 |
| 9 | 57–63 | | 8,500 | 530 | 11 / 2 | 950 / 285 | 33 | 42 / 63 / 22 |
| 10 | 64–70 | | 9,400 | 580 | 12 / 3 | 1,100 / 330 | 35 | 48 / 72 / 24 |
| 11 | 71–77 | | 10,300 | 620 | 13 / 3 | 1,250 / 375 | 37 | 54 / 81 / 26 |
| 12 | 78–84 | | 11,200 | 660 | 14 / 4 | 1,400 / 420 | 39 | 60 / 90 / 28 |
| 13 | 85–90 | | 12,000 | 700 | 15 / 4 | 1,500 / 450 | 40 | 65 / 98 / 30 |

**Assumed rates behind the targets** (check these first if we're off track):
- Waitlist → Founding Member during launch week: ~6–8%.
- Free account → paid within 60 days: ~4–5%.
- Certificate earned → shared to LinkedIn: ~30% (the post-exam screen does the work).
- Verify-page visit → free signup: ~5%.

**Leading indicators to watch weekly:** free lesson starts by `utm_source`; lesson 1 → lesson 2 click rate (the paywall moment); checkout start → purchase rate; refund rate (alarm at > 8%); certificate share rate.

**If we're behind by week 6,** escalate in this order: (1) fix the biggest funnel leak (usually the paywall page or checkout), (2) double down on the top 3 videos and posts by signups, (3) increase founder LinkedIn and B2B outreach volume. **Don't buy ads** (§10).

---

## 10. Paid ads policy

**Default: no paid advertising.** SkillSprint grows 100% organically. That means no paid social, no boosted posts or Spark Ads, no sponsored newsletter placements paid in cash, no paid search, no display. **No paid spend is planned in this 90-day plan.**

**Allowed now (not counted as advertising):** affiliate commissions paid as a percentage of revenue (performance-based), revenue-share partnerships, and contra/swap deals.

**A paid experiment is allowed later only if all of these gates are met, and the CEO approves it in writing:**

1. **Measured organic funnel.** At least **8 consecutive weeks** of clean attribution data **and at least 100 paid conversions**, with a stable site-visitor → paid conversion rate (week-to-week variation within ±25%).
2. **Unit-economics target set in advance.** Target **CAC payback < 3 months on first-year revenue**: maximum allowed CAC = (average first-year net revenue per new paid customer, after refunds) ÷ 12 × 3. Example: if average first-year net revenue is $170, maximum CAC = $170 ÷ 12 × 3 ≈ **$42.50**.
3. **Eligible channels only:** **branded search** (people already searching for us) and **retargeting of past site visitors** who gave tracking consent, in line with privacy and cookie laws. Nothing else without a separate approval.
4. **Hard budget cap:** **≤ $500 total per experiment**, enforced with platform-level spending limits set *before* launch. No auto-renewing budgets.
5. **Kill rules (pre-registered):** stop immediately if (a) $250 is spent with zero attributed paid conversions, (b) the blended CAC at 50% of budget spent is more than 2× the target CAC, or (c) the cap is reached. Don't extend an experiment that hit a kill rule.
6. **Pre-registered plan:** a one-page doc with the hypothesis, target CAC, attribution method (UTM + first-paid conversion within 30 days), the holdout or comparison approach, and the end date, written before spend starts.
7. **Review:** results go to the weekly review. Scaling beyond $500 requires a new written decision, and the same gates apply to each increment.

Affiliates and partners may not run paid ads using SkillSprint's name or trademarks (see the §6.1 terms), so the policy can't be sidestepped through partners.

---

## 11. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Short-form reach stalls | Hook A/B on every video; double down on topics with > 2× median signups; LinkedIn and SEO are the backstop channels |
| "AI-generated teacher" backlash | Lead with disclosure; human-written curriculum; respond calmly; L13 explains the why |
| Platform policy change (AI labels, link reach) | Quarterly policy review; email list ownership is the hedge, so push every channel toward email signup |
| Founding offer undersells | Keep the published limits (1,000 members or 90 days after launch); never extend the date or invent new urgency. Add value instead (founder Q&A, early access to new courses) and push the 7-day and 1-day close reminders |
| High refund rate | Check the onboarding emails and lesson 2 experience; interview 10 refunders |
| Brand name not cleared | Keep the name off irreversible assets until cleared (`brand.md`) |
| Affiliate abuse | Net-45 payouts, the traffic rules, manual review of the top 10 affiliates monthly |
