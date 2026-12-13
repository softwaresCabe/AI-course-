# SkillSprint operations: the AI-native operating model

*How a solo founder plus five AI agent roles run the company each week. **The cadence in use is `ops/README.md`** (one weekly owner check-in, no daily approval windows); where they differ, `ops/README.md` wins. **Agents do the work, and the founder approves anything outward-facing.** Costs marked **(verify)** are list-price estimates to confirm when creating accounts.*

---

## 1. Principles

1. **Human approval at the boundary.** Anything a customer, prospect, partner, the public or a regulator will see, and anything that moves money, needs founder approval. The exception is a category that has explicitly earned autonomy (§4).
2. **Write it down.** Agents work from versioned docs in this repo: `content/CONTENT_GUIDE.md`, `company/*.md`, runbooks and macros. A process that isn't written down doesn't exist.
3. **Batch the founder's attention.** Approvals arrive once a week in the Monday check-in (`ops/README.md`), pre-summarized, with a recommended action. Only the urgent items in `ops/README.md` §5 interrupt the founder in between.
4. **Measure everything** against `kpis.md`. Every agent's weekly output includes its own metrics.
5. **Safe by default.**
   - Agents don't hold production write credentials beyond their role.
   - Stripe refunds go through a capped, policy-checked tool.
   - No agent can delete user data, revoke certificates or change prices on its own.
6. **Disclose AI.** Customer-facing replies written by an agent are signed "SkillSprint Support" and are labeled as AI-assisted in the footer ("Replies may be drafted with AI and reviewed by our team"). We never imply a human wrote something they didn't.

---

## 2. Weekly cadence

| When | What | Who | Output |
|---|---|---|---|
| **Mon 09:00** | KPI pack + **weekly CEO review** (`kpis.md` §6) | Finance & ops agent prepares; founder decides | `reviews/YYYY-Www.md`: ≤ 3 decisions, priorities for the week |
| Mon 11:00 | Agent planning: each agent posts its week plan against the decisions | All agents | Task list per agent |
| **Tue** | **Content day.** Lesson scripts and refreshes enter review. Narration renders queued. | Curriculum agent; SME reviewer (contractor) | Lessons in review |
| **Wed** | **Ship day.** Product releases, content publishes (approved items only) | Engineering + curriculum agents | Release notes, changelog |
| **Thu** | **Growth day.** Experiment readouts, next guides, social batch for the following week, affiliate/partner outreach | Growth agent; founder approves | Approved posts scheduled, experiment decisions |
| **Fri 15:00** | **Retro + finance close-out:** wins, misses, incidents, cash, AI cost check, approval-queue cleanup | All agents; founder 30 min | Retro notes, open risks |
| Daily | Support triage (2×), Stripe reconciliation, AI cost and error alerts, approval windows (2×) | Support, finance, engineering agents | Inbox at zero, alerts handled |
| **Monthly (1st week)** | Monthly close, model re-forecast, new course release (≥ 1/month), freshness audit, vendor review, pricing experiment readout, compliance calendar | Finance, curriculum, growth | Monthly report, updated `financial-model.csv` |
| **Quarterly** | Strategy review, pricing review, legal and policy review (lawyer as needed), security review, agent prompt/permission review | Founder + all agents | Quarterly plan |

**Founder time budget (target):**

| Activity | Hours/week |
|---|---|
| Reviews and approvals | 5 |
| B2B calls | 4 |
| Social posting | 4 |
| Content quality review | 4 |
| Strategy and partners | 3 |
| **Total** | **~20** |

The rest of the week is free for building or for slack.

---

## 3. Agent roles

Each agent is a Claude-powered role with its own system prompt, tools, permissions and checklist. **All five run against the same repo and the same KPI definitions.**

### 3.1 Curriculum agent

| | |
|---|---|
| **Mission** | Publish accurate, fresh, hands-on lessons that people finish |
| **Daily** | Watch the product-change feed (release notes of the AI tools we teach), log lessons affected by changes, answer escalated "is this lesson wrong?" tickets |
| **Weekly** | Draft or refresh 4–6 lessons: script, slides, exercise, quiz, per `CONTENT_GUIDE.md`. Run `node scripts/build-content.mjs --only <slug>` until there are zero errors. Queue narration renders. Review low-rated lessons (< 4.2) and propose fixes. Check grading appeals and calibrate rubrics. |
| **Monthly** | Ship ≥ 1 new course, chosen by waitlist demand. Freshness audit: every lesson reviewed at least every 90 days, and within 14 days of a major product change. Update "last updated" dates. |
| **Tools** | Repo (content folder), build script, TTS API (render only), analytics read access to lesson metrics |
| **Needs founder approval** | Publishing any new or substantially changed lesson (after SME review), new teacher personas or voices, certificate exam changes, any revocation recommendation |
| **KPIs** | Lessons shipped, lesson rating, completion rate, exam pass rate, appeal overturn rate, freshness backlog |

### 3.2 Engineering agent

| | |
|---|---|
| **Mission** | A fast, reliable, secure product, with AI features that are cheap and correct |
| **Daily** | Triage errors and alerts, fix bugs from support, review dependency and security alerts, monitor AI cost per user and tutor latency |
| **Weekly** | Ship features from the weekly priorities through PRs with tests. Run the **tutor and grader eval suite** before any prompt or model change. Keep analytics events matching `kpis.md`. |
| **Monthly** | Dependency upgrades, backup restore test, review of access keys and permissions, cost optimization pass (caching hit rate, model routing) |
| **Tools** | Repo, CI, Vercel preview deploys, Neon branch databases, Sentry, read-only production logs |
| **Needs founder approval** | Production deploys that touch billing, auth, data deletion or certificates; database migrations on production; changes to model choice or tutor caps; new vendors or subprocessors; any change to data collection (privacy impact) |
| **KPIs** | Uptime, p95 latency, error rate, AI cost per paid seat, eval pass rate, lead time to deploy |

### 3.3 Growth agent

| | |
|---|---|
| **Mission** | Grow organic traffic, signups and free→paid conversion, with **no paid ads** |
| **Daily** | Draft social posts and 60-second clips from lesson renders for founder approval. Monitor mentions and reply drafts. Run affiliate onboarding. |
| **Weekly** | 2–3 SEO guides (research → draft → editor review → founder approval). Weekly newsletter draft. Lifecycle email tuning. Experiment design and readouts. Referral program health. B2B account research and outreach drafts (`b2b-playbook.md`). |
| **Monthly** | Channel report (signups and paid by channel, cash CAC), affiliate payouts file for finance, content calendar for the next month, launch plan for each new course |
| **Tools** | CMS/repo (guides), analytics read, email platform (drafts and scheduled sends after approval), social scheduler (drafts), affiliate platform |
| **Needs founder approval** | Every public post until autonomy is granted (§4); every email to > 50 recipients; new affiliates and partners; any experiment touching price, guarantee or copy claims; any outbound to a named person |
| **KPIs** | Visitors, signups, visitor→signup, free→paid, channel mix, referral rate, affiliate revenue |

### 3.4 Support agent

| | |
|---|---|
| **Mission** | Fast, kind, correct answers, and turning tickets into product fixes |
| **Daily** | Triage the inbox at 09:00 and 15:00. Answer from approved macros (§6). Process refunds within policy. Tag themes. File bugs to engineering with reproduction steps. |
| **Weekly** | Top-5 themes report. Propose new or updated macros and help-center articles. CSAT review. |
| **Tools** | Help desk, read access to the user/subscription admin view, **refund tool** (policy-checked: within 14 days, first refund for this customer, ≤ $300), magic-link resend, certificate name-change tool (logs old and new names) |
| **Needs founder approval** | Refunds outside policy or > $300; anything legal (threats, data requests under GDPR/CCPA: the agent drafts and the founder sends); press; certificate revocations; account bans; any reply that isn't based on a macro, until autonomy is granted |
| **SLAs** | See §5 |

### 3.5 Finance & ops agent

| | |
|---|---|
| **Mission** | Know the numbers, protect cash, stay compliant |
| **Daily** | Reconcile Stripe (charges, refunds, disputes, failed payments). Check AI spend vs budget and alert on any user > $10/month or any day > 2× average. Monitor dunning. |
| **Weekly** | **KPI pack + CEO review pre-fill** (Monday). Cash position and 13-week cash forecast. Approval-queue aging. |
| **Monthly** | Close: revenue (incl. deferred revenue for annual plans), COGS, opex, bookkeeping hand-off to the accountant. Re-run `financial-model.py` with actuals and update the forecast. Affiliate commission calculation (30% of collected revenue, 24-month cap). Vendor bill review. Compliance calendar. |
| **Quarterly / annual** | Sales-tax registrations as thresholds are approached (Stripe Tax monitoring), annual renewal reminders configured, insurance renewal, tax-prep package |
| **Tools** | Stripe (read + reports), bank read-only, bookkeeping software, spreadsheets/repo |
| **Needs founder approval** | Any payment or transfer; new subscriptions or tools > $50/month; tax registrations and filings; affiliate payouts |
| **KPIs** | Close on time, forecast accuracy, gross margin, AI cost per seat, cash runway |

---

## 4. Approval matrix

**Legend:**
- **A** = agent may do it autonomously.
- **D** = agent drafts and the founder approves.
- **F** = founder only.

| Action | Default | Can graduate to autonomy? (criteria) |
|---|---|---|
| Reply to support from an approved macro | A | Already autonomous |
| Custom support reply | D | → A after 4 weeks with ≥ 95% of drafts approved unedited, and CSAT ≥ 4.5 |
| Refund within policy (≤ 14 days, first refund, ≤ $300) | A | — |
| Refund outside policy, goodwill credits | D | No |
| Publish a new course or lesson | D (after SME review) | No |
| Fix a typo or broken link in a lesson | A | — |
| Freshness edit (UI path changes, no change to teaching) | D | → A after 8 weeks with clean approvals |
| Social post / newsletter / lifecycle email change | D | Social → A for clips of already-approved lessons after 6 weeks. Newsletters stay D. |
| SEO guide publish | D | → A after 20 approved guides with < 10% edits |
| Outbound B2B email to a named person | D | No (founder sends) |
| Price, plan, discount or guarantee change | F | No |
| New vendor / subprocessor / tool > $50/mo | F | No |
| Production deploy (non-sensitive areas) | A (CI green, tests) | — |
| Production deploy touching billing, auth, data deletion or certificates | D | No |
| Database migration on production | D | No |
| Tutor model or caps change | D (with eval results) | No |
| Certificate revocation | F | No |
| Respond to a legal, privacy or law-enforcement request | F (agent drafts) | No |
| Any payment out (affiliates, vendors, contractors) | F | No |
| Paid-ads test (only after the gate in `unit-economics.md` §6) | F | No |

---

## 5. Support model and SLAs

**Channels:** email ([SUPPORT EMAIL]), in-app contact form, help center. No phone support. No live chat at launch, though the in-app AI tutor handles course questions.

**Hours:** business days 09:00–17:00 [FOUNDER TIME ZONE]. The agent triages twice a day, including one weekend check for billing and access issues only.

| Tier / issue | First response target | Resolution target |
|---|---|---|
| **Teams** (any issue) | **4 business hours** | 2 business days |
| **Pro**, billing or access ("can't log in", "charged twice") | **4 business hours** | 1 business day |
| **Pro**, other | **1 business day** | 3 business days |
| **Free** | **2 business days** | Best effort / help center |
| **Security or privacy report** (any tier) | **4 hours, including weekends** | Triage within 24h. Founder notified immediately. |
| **Data rights request** (access, delete, etc.) | Acknowledge in **2 business days** | Complete within **30 days** (well within the legal maximums) |

**Escalation:** agent → founder for anything legal, angry and public, involving a refund above policy, involving security, or that the agent can't resolve in 2 replies.

---

## 6. Support macros

*Placeholders in `{curly}` are filled by the help desk. Every reply ends with the standard sign-off:*

> — SkillSprint Support
> *Replies may be drafted with AI assistance and reviewed by our team.*

### Macro 1: Refund request (within the 14-day guarantee)

> **Subject:** Your refund is on its way
>
> Hi {first_name},
>
> No problem, and thanks for giving SkillSprint a try. I've refunded **{amount}** to your {card_brand} ending in {last4}. You should see it in 5–10 business days, depending on your bank.
>
> Your {plan_name} plan has been cancelled, so you won't be charged again. You still have free access to the full *AI Quickstart* course and the first lesson of every course. Under our refund policy, certificates earned on the refunded plan are deactivated. Your *AI Quickstart* certificate stays valid.
>
> If you have a moment, what made it not the right fit? One line helps us a lot. We read every answer.
>
> {sign_off}

*Agent checks before sending: purchase ≤ 14 days old (or ≤ 14 days since an annual renewal), first refund for this customer and card, amount ≤ $300. If any check fails, draft the reply for founder approval.*

### Macro 2: Login link not arriving

> **Subject:** Let's get you signed in
>
> Hi {first_name},
>
> Sorry about that. Sign-in links usually arrive within a minute. Here's what fixes it 9 times out of 10:
>
> 1. **Check spam, junk, or Promotions.** Search for "SkillSprint". The sender is {sender_address}.
> 2. **Make sure it's the right address.** We have your account under **{masked_email}**. If you signed up with a different email, request the link there.
> 3. **Work email?** Some company filters hold automated emails for a few minutes or block them. Try again in 5 minutes, or ask IT to allow {sender_domain}.
> 4. **Use the newest link.** Each link works once and expires after {link_expiry_minutes} minutes. Requesting a new one cancels older ones.
>
> I've just sent you a fresh link. If it still doesn't show up within 10 minutes, reply here and I'll sort it out directly.
>
> {sign_off}

*Agent: resend via the admin tool. Check Resend delivery logs for a bounce or block and mention it if there is one. Never change the account email without verifying ownership from the original address.*

### Macro 3: Certificate name change

> **Subject:** Your certificate name has been updated
>
> Hi {first_name},
>
> Done. Your **{course_title}** certificate now shows **{new_name}**. The verification link stays the same: {verification_url}
>
> If you've already added it to LinkedIn, the link will show the updated name automatically. You don't need to re-add it. Any downloaded PDF will need re-downloading from your dashboard.
>
> Quick note: certificates show the name of the person who completed the work, so we can update spelling, legal name changes, preferred names and formatting. We can't transfer a certificate to someone else.
>
> {sign_off}

*Agent: apply the change only if the request comes from the account's email address. The change log records the old name, new name and date. For a third name change on the same certificate, or a name that doesn't plausibly belong to the account holder, escalate to the founder.*

### Macro 4: Cancel subscription

> **Subject:** Your subscription is cancelled
>
> Hi {first_name},
>
> All set. Your **{plan_name}** plan is cancelled and **won't renew**. You keep full access until **{period_end_date}**, and you won't be charged again.
>
> Good to know:
> - Your progress and any certificates you've earned stay in your account, and the verification links keep working.
> - You can restart anytime from your account page. Your progress will be right where you left it.
> - Next time, you can cancel yourself in two clicks: **Account → Billing → Cancel plan**.
>
> {refund_line}
>
> Thanks for learning with us, {first_name}.
>
> {sign_off}

*Agent: cancel in Stripe at period end. Set `{refund_line}` to "Since you're within 14 days of your purchase, I can also refund you in full. Just reply 'refund'." when eligible, and leave it empty otherwise. **Never** add retention offers or friction to a cancel request.*

### Macro 5: Team invoice request

> **Subject:** Your SkillSprint Teams invoice
>
> Hi {first_name},
>
> Happy to help. Your invoice for **{seats} seats × $300/seat/year = {total}** (plus applicable tax) is attached and also available here: {hosted_invoice_url}
>
> - **Invoice number:** {invoice_number}
> - **Billing period:** {period_start} – {period_end}
> - **Payment options:** card or ACH bank transfer through the secure link above. For a wire, reply and we'll send instructions.
> - **Payment terms:** {net_terms}. Seats are active now. You don't need to wait for payment to clear.
>
> Need a **PO number, VAT/tax ID, a different billing address, or our W-9**? Reply with the details and I'll reissue the invoice the same day.
>
> {sign_off}

*Agent: create or reissue the invoice in Stripe with the customer's legal entity name, address, PO and tax ID. W-9 and security questionnaires go to the founder for signature or approval.*

---

## 7. Tool stack and estimated monthly cost

*Estimates are at launch scale. Each price is a list-price estimate **(verify)** at signup. The model's "tools" line is $650/month in months 1–6 (base).*

| Function | Tool (default choice) | Est. monthly cost | Notes |
|---|---|---|---|
| Domain + DNS | Registrar (e.g., Cloudflare/Namecheap) | ~$1–5 (≈ $15–60/yr) **(verify)** | |
| Hosting | **Vercel** Pro | ~$20/member + usage ≈ **$20–60** **(verify)** | Audio via Vercel Blob or another object store + CDN |
| Database | **Neon** Postgres (Launch-tier plan) | ≈ **$20–70** **(verify)** | Branch DBs for previews |
| Payments | **Stripe** (Billing, Tax, Checkout, Customer Portal) | **Variable** (in COGS: ~4.1% + $0.30) | Assumption, see `unit-economics.md` |
| AI (product) | **Anthropic API**: Sonnet 5.5 tutor, Haiku 5.5 free/overflow, Opus 5.5 grading | **Variable** (COGS ≈ $0.85/Pro/month) | Usage dashboards and spend limits on |
| AI (company agents) | **Claude** for the five agent roles | **≈ $800** (model "agents" line, base) | Budgeted separately from product COGS |
| Narration | **ElevenLabs** (or chosen TTS) paid plan | ≈ **$22–99** **(verify)** | Commercial-use license required. Stock or designed voices only; **no cloning of real people**. |
| Email (transactional + newsletter) | **Resend** | ≈ **$0–20** **(verify)** | SPF, DKIM and DMARC configured |
| Product analytics | **PostHog** (or Plausible for web analytics) | ≈ **$0–50** (free tiers) **(verify)** | Cookie consent where required |
| Error monitoring | Sentry | ≈ **$0–26** **(verify)** | |
| Help desk | Help Scout / Plain / Crisp | ≈ **$0–50** **(verify)** | Needs an API for the support agent |
| Affiliates | Rewardful / Stripe-native promo codes | ≈ **$0–49** **(verify)** | 30% recurring on collected revenue |
| SEO | Google Search Console (free) + one paid keyword tool | ≈ **$0–130** **(verify)** | Start with free tools |
| Design | Figma / Canva | ≈ **$15–20** **(verify)** | Persona avatars, slides |
| Social scheduling / clips | Buffer or similar + a clip editor | ≈ **$20–40** **(verify)** | |
| Workspace + email | Google Workspace | ≈ **$7–14/user** **(verify)** | support@, billing@, privacy@ aliases |
| Password manager | 1Password / Bitwarden | ≈ **$4–8** **(verify)** | Shared vault for agent credentials with least privilege |
| Bookkeeping | QuickBooks / Xero / Wave + accountant | ≈ **$15–50** software **(verify)**; accountant in "services" | |
| Bank | Mercury / Relay / local bank | **$0** typical **(verify)** | |
| Insurance | Tech E&O + cyber | ≈ **$50–125** **(verify)** | In "services" line |
| Status page | Free tier | $0 | |
| **Total fixed tools (launch)** | | **≈ $500–800/month** | The model uses $650 |

---

## 8. Incident and quality runbooks (summary)

| Incident | First 30 minutes | Owner |
|---|---|---|
| Site down / checkout broken | Status page update. Roll back the last deploy. Notify the founder. Post-mortem within 48h. | Engineering |
| AI provider outage | Tutor shows "taking a short break" and grading jobs queue. No silent failures. | Engineering |
| AI cost spike (> 2× daily average) | Identify the user or route. Enforce caps. Check caching. Notify finance. | Engineering + finance |
| Wrong or harmful tutor answer reported | Capture the transcript. Fix the lesson context or prompt. Add the case to evals. Reply to the user. | Engineering + curriculum |
| Suspected certificate fraud | Freeze the certificate (not public-revoked). Collect evidence. The founder decides per `legal/certificate-policy.md`. | Curriculum → founder |
| Data breach suspicion | Contain it, preserve logs, notify the founder immediately. Counsel assesses notification duties (state laws, GDPR 72h). | Engineering → founder |
| Chargeback | Submit evidence (terms acceptance, usage logs, cancellation policy) within Stripe's deadline | Finance |
