# Wrenstep KPIs

*What we measure, exactly how, and what "good" looks like in the first 90 days. The finance & ops agent produces the weekly KPI pack every Monday by 09:00 (founder's time zone) using these definitions. Targets come from the **base case** in `financial-model.csv`. They are targets to beat, not forecasts we're sure of.*

**Policy reflected here:** all acquisition is organic. There are no paid-ad metrics until the paid-ads gate in `unit-economics.md` §6 is passed.

---

## 1. North-star metric

### **Weekly Active Learners (WAL)**: unique users who complete ≥ 1 lesson in a 7-day window

A lesson counts as complete when its slides finish **and** either the exercise is marked done or the quick-check quiz is submitted.

**Why this metric:**
- It sits upstream of everything we sell. Learners who complete lessons convert, renew, earn certificates and share them.
- Unlike visits or signups, it can't be gamed with traffic.
- Unlike MRR, it moves weekly, so we can act on it.

**Guardrail pair:** we report **Paid WAL %** (the share of active paid seats that are in WAL) to catch silent churn risk, and **certificates issued** to show that people are reaching the outcome.

---

## 2. Data model assumed by the definitions

The current repo only has `course_progress`. The engineering agent creates or aligns these tables before launch. If names differ, update this doc and not the meaning.

```sql
users(id uuid pk, email text, created_at timestamptz, signup_source text, utm_source text, utm_medium text,
      utm_campaign text, referrer_user_id uuid null, affiliate_id text null, country text, track_pref text,
      team_id uuid null, is_internal boolean default false)

subscriptions(id uuid pk, user_id uuid null, team_id uuid null, stripe_subscription_id text,
      plan text,            -- 'pro_monthly' | 'pro_annual' | 'pro_annual_founding' | 'teams_annual'
      status text,          -- 'active' | 'past_due' | 'canceled' | 'refunded'
      seats int default 1, amount_cents int, currency text, interval text,  -- 'month' | 'year'
      started_at timestamptz, current_period_end timestamptz, cancel_at_period_end boolean,
      canceled_at timestamptz null, ended_at timestamptz null, refunded_at timestamptz null,
      coupon text null, region_tier text default 'A')

lesson_progress(user_id uuid, course_slug text, lesson_slug text, started_at timestamptz,
      slides_completed_at timestamptz null, exercise_done_at timestamptz null, quiz_submitted_at timestamptz null,
      quiz_score numeric null, completed_at timestamptz null,  -- set when slides done AND (exercise OR quiz)
      primary key (user_id, course_slug, lesson_slug))

certificates(id uuid pk, user_id uuid, course_slug text, issued_at timestamptz, verification_code text unique,
      exam_score numeric, project_score numeric, name_on_certificate text, revoked_at timestamptz null,
      revoked_reason text null, is_public boolean default true)

events(id bigserial pk, user_id uuid null, anonymous_id text, name text, properties jsonb, created_at timestamptz)
```

**Event names (canonical):**

| Area | Events |
|---|---|
| Acquisition | `page_view` (props: `path`, `referrer`, `utm_*`), `signup_completed` |
| Learning | `lesson_started`, `lesson_completed`, `exercise_done`, `quiz_submitted` |
| Tutor | `tutor_message_sent` (props: `model`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cost_usd`) |
| Monetization | `paywall_viewed`, `pricing_viewed`, `checkout_started` (props: `plan`), `checkout_completed` |
| Certificates | `exam_started`, `exam_passed`, `project_submitted`, `project_graded` (props: `score`, `cost_usd`), `certificate_issued`, `certificate_shared` (props: `channel`), `certificate_verified` (public verification page view) |
| Lifecycle | `waitlist_joined` (props: `course_slug`), `referral_sent`, `refund_requested`, `cancel_started`, `cancel_completed` |
| Support | `support_ticket_created`, `support_first_response` |

**Conventions:**
- Exclude `users.is_internal = true` everywhere.
- Weeks run Monday 00:00 to Sunday 23:59 in the founder's time zone.
- `:ws` and `:we` are the week start and end.
- "Paid seat" means an active individual subscription or one seat of an active Teams subscription.

---

## 3. Funnel metrics and definitions

### 3.1 Acquisition

| Metric | Definition | SQL-ish |
|---|---|---|
| **Visitors** | Unique `anonymous_id` with ≥ 1 `page_view` in the week | `select count(distinct anonymous_id) from events where name='page_view' and created_at between :ws and :we;` |
| **Visitors by channel** | Same, grouped by first-touch channel (`utm_source` or referrer domain mapped to: seo, social, affiliate, referral, community, direct, email, b2b) | `... group by channel_of(properties)` |
| **Signups** | New accounts | `select count(*) from users where created_at between :ws and :we and not is_internal;` |
| **Visitor → signup %** | Signups ÷ visitors | |
| **Waitlist joins** | Joins for coming-soon courses, by course (demand signal for production order) | `select properties->>'course_slug', count(distinct coalesce(user_id::text, anonymous_id)) from events where name='waitlist_joined' and created_at between :ws and :we group by 1;` |

### 3.2 Activation and engagement

| Metric | Definition | SQL-ish |
|---|---|---|
| **Activation rate (D1)** | % of the week's signups who complete ≥ 1 lesson within 24h of signup | `select avg((exists(select 1 from lesson_progress lp where lp.user_id=u.id and lp.completed_at <= u.created_at + interval '24 hours'))::int) from users u where u.created_at between :ws and :we;` |
| **WAL (north star)** | Distinct users with a completed lesson in the week | `select count(distinct user_id) from lesson_progress where completed_at between :ws and :we;` |
| **Paid WAL %** | Paid seats in WAL ÷ active paid seats | Join WAL users to `paid_users(:we)` (view below) |
| **Lessons completed / WAL** | Depth of learning | `count(*) / count(distinct user_id)` on `lesson_progress` for the week |
| **D7 / D30 learner retention** | % of a signup cohort with a completed lesson in days 7–13 / 30–36 | Cohort query on `users.created_at` and `lesson_progress.completed_at` |
| **Tutor usage** | Messages per WAL; % of WAL using the tutor | `events where name='tutor_message_sent'` |
| **Course completion rate** | % of users who started a course and completed all of its lessons within 30 days | `lesson_progress` grouped by user and course, compared to the lesson count per course |

```sql
-- Helper view: paid users at a point in time (individual + team seats)
create view paid_seats_at as
select s.user_id, s.team_id, s.plan, s.seats
from subscriptions s
where s.started_at <= :t
  and coalesce(s.ended_at, s.refunded_at, 'infinity') > :t
  and s.status in ('active','past_due','canceled');   -- canceled = scheduled to end, still paid through period end
```

### 3.3 Monetization

| Metric | Definition | SQL-ish |
|---|---|---|
| **New paid seats** | Self-serve subscriptions started in the week, plus Teams seats started | `select sum(seats) from subscriptions where started_at between :ws and :we;` |
| **Free → paid (period)** | New self-serve paid ÷ signups in the same period (matches `free_to_paid_rate` in the model) | |
| **Free → paid (cohort, 30-day)** | % of a signup cohort that has a paid subscription within 30 days | `select avg((exists(select 1 from subscriptions s where s.user_id=u.id and s.started_at <= u.created_at + interval '30 days'))::int) from users u where u.created_at between :ws and :we;` |
| **Pricing → checkout %** | `checkout_started` ÷ `pricing_viewed` (distinct users) | events |
| **Checkout completion %** | `checkout_completed` ÷ `checkout_started` | events |
| **Annual mix** | Share of new individual paid on annual plans (incl. Founding) | `select avg((interval='year')::int) from subscriptions where started_at between :ws and :we and team_id is null;` |
| **Founding seats sold (cumulative)** | Progress toward the 1,000 cap | `select count(*) from subscriptions where plan='pro_annual_founding' and refunded_at is null;` |
| **Active paid seats** | Paid seats at week end | `select sum(seats) from paid_seats_at(:we);` |
| **MRR** | Monthly-normalized recurring revenue at week end. Annual = amount/12. Excludes refunded. Before any tax. | `select sum(case when interval='year' then amount_cents/12.0 else amount_cents end)/100 from subscriptions where <paid at :we>;` |
| **Revenue per visitor (RPV)** | Cash collected from new subscriptions in the week (net of refunds to date) ÷ visitors | Primary metric for pricing tests |
| **ARPU** | MRR ÷ active paid seats | |

### 3.4 Retention and churn

| Metric | Definition | SQL-ish |
|---|---|---|
| **Refund rate** | Refunds of subscriptions started in the trailing 28 days ÷ subscriptions started in that window | `select avg((refunded_at is not null)::int) from subscriptions where started_at between :we - 28 and :we;` |
| **Monthly-plan logo churn** | Monthly subscriptions ending in the month ÷ monthly subscriptions active at month start | `subscriptions where interval='month'` |
| **Cancel-scheduled rate** | % of active paid with `cancel_at_period_end = true` (leading indicator for annual) | |
| **Annual renewal rate** | Of annual subscriptions reaching a renewal date in the month, the % that renewed and weren't refunded | Available from month 13 |
| **Net revenue retention (Teams)** | MRR from Teams accounts 12 months ago, today ÷ their MRR then | Available from month 13 |
| **Involuntary churn** | Subscriptions ended for failed payment ÷ active | Stripe `past_due` → ended |
| **Chargeback rate** | Disputes ÷ charges (trailing 30 days) | Stripe |

### 3.5 Outcomes and virality

| Metric | Definition | SQL-ish |
|---|---|---|
| **Certificates issued** | Non-revoked certificates issued in the week (free *AI Quickstart* and paid) | `select count(*) from certificates where issued_at between :ws and :we and revoked_at is null;` |
| **Certificate share rate** | % of certificates issued in the week with ≥ 1 `certificate_shared` within 7 days | events join certificates |
| **Verification views** | `certificate_verified` events: proof that third parties look at our certificates | events |
| **Exam pass rate / project appeal rate** | Passed ÷ attempted; appeals ÷ graded projects; overturned ÷ appeals | Quality of assessment |
| **Lesson usefulness** | % "Yes" on the one-tap "Was this lesson useful?" at the end of each lesson; lessons under 70% (with ≥ 5 votes) are flagged | `lesson_feedback` table |
| **Course rating** | Mean 1–5 stars and % would-recommend, asked after the certificate exam. Private: never published without the owner's approval | `course_ratings` table |
| **Lesson completion and drop-off** | Per lesson: finished ÷ opened, and % of learners who finished the previous lesson but not this one | `lesson_progress`, `events` (`lesson_view`) |
| **Most-missed questions** | Quiz and exam questions missed on more than half of attempts (≥ 8 attempts) | `question_results` table |
| **Open problem reports** | Learner "Report a problem" items on slides and questions not yet fixed or dismissed | `problem_reports` table |

All of these come from `lib/quality.mjs`, shown in `/admin` (Course quality) and in `npm run kpis` (the `quality` key in `--json`). Thresholds live at the top of that file.

### 3.6 Growth channels (organic)

| Metric | Definition |
|---|---|
| **Signups and paid by channel** | First-touch attribution on `users.utm_source`, `affiliate_id`, `referrer_user_id` |
| **Referral rate** | % of paid users sending ≥ 1 referral in the month; referred paid customers per month |
| **Affiliate revenue & commissions owed** | Collected revenue from affiliate-attributed customers × 30% (24-month cap) |
| **SEO** | Guides published; organic clicks (from Search Console); signups from guide pages |
| **Email** | List size; weekly newsletter open and click rate; unsubscribes |
| **B2B pipeline** | Accounts contacted → replied → call → pilot → won; seats won; pilot conversion rate |

### 3.7 Unit economics and operations

| Metric | Definition |
|---|---|
| **AI cost per paid seat (month-to-date, annualized to monthly)** | `sum(properties->>'cost_usd')` over `tutor_message_sent` + `project_graded` by paid users ÷ active paid seats |
| **AI cost per free MAU** | Same for free users |
| **Top-10 tutor users by cost** | Watch the fair-use tail. Alert if any user exceeds $10/month. |
| **Gross margin %** | (Revenue − COGS) ÷ revenue, from Stripe + vendor bills, monthly |
| **Support: first response time (median, p90), tickets per 100 paid, CSAT** | From the help desk |
| **Approval queue age** | Median hours that outward-facing items wait for founder approval (target < 24h) |

---

## 4. Weekly targets: first 90 days (base case)

Week 1 is launch week. Weeks 1–4 ≈ M1, 5–8 ≈ M2, and 9–13 ≈ M3 of `financial-model.csv`. Cumulative columns are end-of-week values.

| Week | Visitors | Signups | Activation D1 | **WAL** | New paid | Active paid (cum.) | MRR (cum.) | Annual mix | Refund rate (≤) | Certificates issued | Guides published | Affiliates live (cum.) | Teams pilots (cum.) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 8,000 | 480 | 45% | 250 | 40 | 39 | $700 | 70% | 5% | 30 | 3 | 10 | 0 |
| 2 | 5,000 | 300 | 45% | 250 | 14 | 52 | $940 | 65% | 5% | 35 | 3 | 12 | 0 |
| 3 | 3,800 | 228 | 47% | 245 | 10 | 61 | $1,100 | 65% | 5% | 30 | 3 | 14 | 0 |
| 4 | 3,200 | 192 | 48% | 245 | 8 | 69 | $1,255 | 65% | 5% | 30 | 3 | 15 | 0 |
| 5 | 3,000 | 180 | 50% | 235 | 6 | 74 | $1,350 | 65% | 5% | 28 | 2 | 16 | 0 |
| 6 | 3,000 | 180 | 50% | 230 | 6 | 80 | $1,440 | 65% | 5% | 28 | 2 | 17 | 1 |
| 7 | 3,000 | 180 | 50% | 225 | 6 | 85 | $1,530 | 65% | 5% | 28 | 2 | 18 | 1 |
| 8 | 3,000 | 180 | 52% | 220 | 7 | 91 | $1,627 | 65% | 5% | 30 | 2 | 19 | 1 |
| 9 | 2,550 | 153 | 52% | 220 | 5 | 95 | $1,700 | 65% | 5% | 30 | 2 | 20 | 2 |
| 10 | 2,600 | 156 | 53% | 220 | 5 | 100 | $1,780 | 65% | 5% | 30 | 2 | 21 | 2 |
| 11 | 2,650 | 159 | 54% | 220 | 6 | 105 | $1,870 | 65% | 5% | 32 | 2 | 22 | 2 |
| 12 | 2,750 | 165 | 55% | 225 | 6 | 110 | $1,960 | 65% | 5% | 32 | 2 | 23 | 3 |
| 13 | 2,800 | 168 | 55% | 230 | 6 | 116 | $2,054 | 65% | 5% | 35 | 2 | 25 | 3 |
| **90-day total** | **~45,000** | **~2,700** | | | **~125** | **116** | **$2,054** | | | **~400** | **30** | **25** | **3** |

**Standing weekly guardrails (every week):**

| Guardrail | Threshold |
|---|---|
| Pricing → checkout | ≥ 12% |
| Checkout completion | ≥ 45% |
| Paid WAL % | ≥ 50% |
| AI cost per paid seat | ≤ $1.25/month (annualized from the week) |
| Any single user's AI cost | ≤ $10/month |
| Support first response (median) | ≤ 8 business hours |
| Chargebacks | ≤ 0.3% |
| Lessons rated useful | ≥ 85% "Yes"; no lesson under 70% |
| Course rating | ≥ 4.3/5 |
| Open problem reports older than 7 days | 0 |
| Approval queue age (median) | < 24h |

**Stretch (aggressive case) markers:** 90-day active paid ≥ 350 and MRR ≥ $6k.

**Red-flag markers (conservative case or worse):** active paid < 30 or MRR < $560 at week 13. Act on any red flag immediately (see the review template, §6).

---

## 5. Metric ownership

| Area | Owner agent | Founder role |
|---|---|---|
| Acquisition, SEO, social, referral, affiliates | Growth | Approves posts, partners and experiments |
| Activation, WAL, completion, lesson ratings | Curriculum (content) + Engineering (product) | Weekly priority call |
| Monetization, churn, unit economics, AI cost | Finance & ops | Pricing decisions, discount exceptions |
| Certificates, assessment quality, appeals | Curriculum | Final say on revocations |
| Support metrics | Support | Escalations |
| B2B pipeline | Growth (research, drafts) | Owns calls and deals |

---

## 6. Weekly CEO review template

*The finance & ops agent pre-fills everything except the decisions. It runs Monday 09:00–09:45 and is filed as `reviews/YYYY-Www.md`.*

```markdown
# Weekly review: Week [NN] ([date range])

## 1. Scoreboard (actual vs target vs last week)
| Metric | Actual | Target | Last wk | Status (GREEN ≥100% / YELLOW 80–99% / RED <80%) |
|---|---|---|---|---|
| WAL (north star) | | | | |
| Visitors / Signups / Visitor→signup % | | | | |
| Activation D1 % | | | | |
| New paid (self-serve / Teams seats) | | | | |
| Free→paid (period %) | | | | |
| Active paid seats / MRR / ARPU | | | | |
| Annual mix % / Founding sold (cum.) | | | | |
| Refunds % / Chargebacks % / Cancels scheduled | | | | |
| Certificates issued / share rate % | | | | |
| AI cost per paid seat / top user cost | | | | |
| Support FRT median / CSAT / tickets per 100 paid | | | | |
| Cash balance / burn or net this month | | | | |

## 2. What moved and why (≤ 5 bullets, numbers first)
-

## 3. Funnel bottleneck of the week
The single conversion step furthest below target: ______. Hypothesis: ______.

## 4. Experiments
| Experiment | Status | Result so far | Decision needed? |
|---|---|---|---|

## 5. Content & product shipped / next
- Shipped:
- Next week (max 3 priorities):

## 6. Customer voice
- Top 3 support themes:
- Best quote / worst quote:
- Refund reasons (counts):

## 7. Risks & red flags
- (Anything on the red-flag list in kpis.md §4, vendor incidents, legal/compliance items)

## 8. Approvals queue (founder)
| Item | Owner agent | Waiting since | Approve / change / reject |
|---|---|---|---|

## 9. Decisions (founder fills in)
1.
2.
3.

## 10. Commitments for next week (owner, due)
-
```

**Rules for the review:**
1. Start with the north star and the single worst funnel step. Don't review every metric in depth.
2. Any metric in RED for **2 consecutive weeks** gets an owner and a written plan in the same meeting.
3. Make no more than 3 decisions per week, and record them.
4. Once a month (first Monday), add the following:
   - Monthly P&L vs model.
   - Model re-forecast. The finance agent updates the `financial-model.py` inputs with actuals.
   - Cohort retention curves.
   - Vendor cost review.
   - Pricing experiment readouts.
