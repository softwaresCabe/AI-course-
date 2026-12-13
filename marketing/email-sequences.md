# Email sequences

18 lifecycle emails across 6 sequences. All copy is ready to load into the email platform.

## Global settings

- **From:** `{{founder_first_name}} at SkillSprint` (a real person on the team). Emails never come "from" an AI teacher persona. When we quote a teacher, we label them as AI.
- **Reply-to:** a monitored inbox. Replies are read by a human within 1 business day, and we invite replies often because they're our best research.
- **Format:** plain-text-style (minimal design), one primary link per email, 50–200 words. Every email has a working unsubscribe link and our mailing address (CAN-SPAM/GDPR).
- **UTM on every link:** `utm_source=newsletter&utm_medium=email&utm_campaign=<sequence>&utm_content=<email-id>`, where sequence is one of `onboarding`, `pro-convert`, `checkout`, `cert-loop`, `teams-nurture`, `winback`.
- **Frequency cap:** at most 1 sequence email per day per person. When sequences overlap, priority goes: checkout > cert-loop > onboarding > pro-convert > winback. Broadcasts never go out on the same day as a sequence email.
- **Exit rules:** buying Pro, Founding or Teams exits `pro-convert` and `checkout` immediately. Unsubscribing exits everything except transactional emails (receipts, password resets, certificates).

### Merge fields

| Field | Meaning | Fallback |
|---|---|---|
| `{{first_name}}` | Learner first name | "there" |
| `{{course_title}}` | Course most recently started | "AI Quickstart" |
| `{{course_url}}` | That course's page | `/courses/ai-quickstart` |
| `{{next_lesson_title}}` / `{{next_lesson_url}}` | Next unfinished lesson | AI Quickstart lesson 1 |
| `{{lessons_completed}}` | Count of completed lessons | 0 |
| `{{track}}` | `work`, `builder` or `both` (from signup) | `work` |
| `{{certificate_title}}` / `{{verify_url}}` / `{{linkedin_add_url}}` | Certificate data | n/a (only sent when present) |
| `{{referral_url}}` | Personal referral link (`/refer`) | n/a |
| `{{checkout_url}}` | Resumes the saved checkout | `/pricing` |
| `{{plan_name}}` / `{{plan_price}}` | The plan in the abandoned checkout | n/a |
| `{{founding_spots_left}}` | Live count (only rendered when `{{founding_open}}` is true) | n/a |
| `{{founding_close_date}}` | Launch day + 90 days, e.g. "March 14" (`{{founding_open}}` turns false at 1,000 members or on this date, whichever comes first) | n/a |
| `{{company_name}}` / `{{seat_count}}` | Teams lead data | "your team" / n/a |
| `{{founder_first_name}}` | Sender | n/a |

Conditional blocks are written as `[IF condition] … [ELSE] … [END]`. Translate them to the platform's syntax.

---

## 1. Welcome / onboarding (5 emails)

**Trigger:** free account created. **Goal:** first lesson finished within 24 hours; AI Quickstart certificate within 10 days.
**Branching:** `{{track}} = builder` swaps the W4 content block. Anyone who completes AI Quickstart early skips W5 and gets CE1.

### W1 · Immediately
**Subject:** Your first AI skill takes 8 minutes
**Preview:** Start here. One lesson, one real task.

Hi {{first_name}},

Welcome to SkillSprint. I'm {{founder_first_name}}, one of the people who built it.

Here's how this works: every lesson is 6–12 minutes and ends with you doing something real on your own work. Not watching. Doing.

Start here:
**→ [{{next_lesson_title}}]({{next_lesson_url}})**

A quick heads-up so nothing surprises you: your teacher in AI Quickstart is **Nova, an AI-generated teacher** (synthetic voice, animated slides). Our team writes and reviews every lesson. The AI just delivers it, which lets us update lessons fast when AI tools change.

Everything in AI Quickstart is free, including the certificate at the end.

One question: what's the one task you most want AI to help with this month? Hit reply and tell me. I read every answer, and it shapes what we teach next.

{{founder_first_name}}

---

### W2 · Day 1 (skip if 2+ lessons completed; send W2-alt below instead)
**Subject:** The 5-part prompt (steal this)
**Preview:** Role, task, context, format, constraints.

Hi {{first_name}},

If you only remember one thing from SkillSprint, make it this. Every good prompt has 5 parts:

1. **Role.** Who should the AI be?
2. **Task.** The exact job.
3. **Context.** What it can't guess: audience, goal, facts.
4. **Format.** What the output should look like.
5. **Constraints.** What to avoid.

Before: "Write an email about the project delay."
After: "You're a project manager writing to a client. Tell them the launch moves from May 6 to May 20 because of a security review. They're frustrated but reasonable. Under 120 words, the new date in the first sentence, one apology max, no jargon."

Try it on one real email today.

[IF lessons_completed < 1]
And if you haven't started yet, your first lesson is waiting: [{{next_lesson_title}}]({{next_lesson_url}})
[ELSE]
Keep going: [{{next_lesson_title}}]({{next_lesson_url}})
[END]

{{founder_first_name}}

**W2-alt subject (already moving fast):** You're ahead of 90% of new learners. Here's a shortcut
*(Only use the "90%" claim if the dashboard confirms it; otherwise use: "You're off to a fast start. Here's a shortcut.")* Body: the same 5-part prompt block, then "Next up: [{{next_lesson_title}}]({{next_lesson_url}})".

---

### W3 · Day 3
**Subject:** The AI mistake that ends up in a slide deck
**Preview:** 3 things to check before you trust an AI answer.

Hi {{first_name}},

AI can sound exactly as confident when it's wrong as when it's right. That's the problem with hallucinations: they're fluent, specific and plausible.

Before an AI answer goes into anything with your name on it, check three things:

- **Numbers:** find the original source yourself.
- **Names and quotes:** did they really say it, in those words?
- **Citations:** open every link. Does it exist? Does it say that?

And one rule for work: **don't paste personal data, passwords or confidential numbers into AI tools your company hasn't approved.** Use placeholders like "Customer A" and "[AMOUNT]". The AI writes just as well.

Both of these have their own 10-minute lesson in AI Quickstart (lessons 4 and 5), with a hands-on exercise:
**→ [Continue AI Quickstart]({{next_lesson_url}})**

{{founder_first_name}}

---

### W4 · Day 5
**Subject:** Pick your next skill (lesson 1 is free in every course)
**Preview:** Writing, spreadsheets, meetings, automation, code…

Hi {{first_name}},

Lesson 1 of **every** SkillSprint course is free. Here's where I'd start, based on what you do:

[IF track = builder]
- **Using Copilot, Claude Code or Cursor?** → [Ship Faster with AI Coding Assistants](/courses/ai-coding-assistants)
- **Building on an LLM API?** → [LLM APIs: Prompts, Structured Output & Tool Use](/courses/llm-apis-101)
- **Chatting with your company's docs?** → [RAG on Postgres: Chat with Your Data](/courses/rag-pgvector)
- **Want the fundamentals?** → [How LLMs Actually Work](/courses/how-llms-work)
[ELSE]
- **Drowning in email?** → [AI for Writing & Email](/courses/ai-writing-email)
- **Live in spreadsheets?** → [AI for Spreadsheets & Data](/courses/ai-spreadsheets-data)
- **Too many meetings?** → [AI for Meetings & Research](/courses/ai-meetings-research)
- **In marketing?** → [AI for Marketing](/courses/ai-marketing-content)
- **Same tasks every week?** → [No-Code AI Automation](/courses/no-code-ai-automation)
[END]

Each lesson 1 is 6–12 minutes, with an exercise you do on your own work.

{{founder_first_name}}

P.S. Not sure? Reply with your job title and I'll suggest one.

---

### W5 · Day 8 (only if AI Quickstart isn't complete)
**Subject:** {{first_name}}, your first certificate is {{lessons_remaining}} lessons away
*(If the platform can't compute `lessons_remaining`, use: "Your first certificate is closer than you think")*
**Preview:** Free, verifiable, one click to add to LinkedIn.

Hi {{first_name}},

When you finish AI Quickstart and pass the short exam, you get a **SkillSprint certificate**, free.

It's not a "watched the videos" badge. It means you:
- passed a scenario-based exam (80% to pass), and
- completed a practical project, graded against a rubric.

Each certificate has a **public verification page**, and you can add it to LinkedIn in one click. Anyone who clicks it can see exactly what you were tested on.

You've finished {{lessons_completed}} of 6 lessons. Pick up where you left off:
**→ [{{next_lesson_title}}]({{next_lesson_url}})**

{{founder_first_name}}

---

## 2. Free → Pro conversion (4 emails)

**Trigger:** the *first* of: (a) clicks a paywalled lesson 2, (b) completes AI Quickstart, (c) Day 10 after signup with 2+ lessons completed. **Exit:** any purchase.
**Offer block:** `[IF founding_open]` shows Founding Member; otherwise it shows standard annual.

### C1 · Trigger + 0 (2 hours after the trigger, so it doesn't feel like surveillance)
**Subject:** What's behind lesson 2
**Preview:** Every course, the AI tutor, every certificate.

Hi {{first_name}},

You've been learning in **{{course_title}}**. Lesson 2 and everything after it are part of SkillSprint Pro.

Pro includes:
- **Every course** in AI at Work and AI Builder (14 today, with new courses every month)
- **The AI tutor**: ask questions about any lesson and get unstuck on your own exercise
- **All certificates**, each with a public verification page and one-click "Add to LinkedIn"

Pricing is simple: **$29/month, or $199/year** (about 43% less than monthly).

[IF founding_open]
**Founding Member offer:** **$149 for the first year** of Pro annual, for the first 1,000 annual members or until {{founding_close_date}}, whichever comes first. {{founding_spots_left}} spots left (that's a live count).
[END]

Every plan has a **14-day money-back guarantee**. If it's not worth it, email us and we'll refund you in full.

**→ [Continue {{course_title}}]({{checkout_url}})**

{{founder_first_name}}

---

### C2 · Trigger + 2 days
**Subject:** "Can't I just learn this on YouTube?"
**Preview:** Honestly? Some of it, yes.

Hi {{first_name}},

A fair question we get a lot: can't you learn all this free on YouTube?

Honestly, some of it, yes. We post free AI tips every day ourselves.

What free videos don't give you:
1. **A path.** Someone else decides what you need next, in the right order, so you don't have to search for it.
2. **Practice.** Every lesson ends with an exercise on *your* work, with success criteria to check yourself against.
3. **Proof.** A certificate from an exam and a graded project, which anyone can verify.
4. **Current lessons.** We update lessons when tools change. A two-year-old tutorial doesn't.

If that's worth about $17 a month to you (the annual plan), Pro is a good deal. If not, our free tier is genuinely useful, and you're welcome to stay on it.

**→ [See what's in Pro](/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=pro-convert&utm_content=c2)**

{{founder_first_name}}

---

### C3 · Trigger + 5 days
**Subject:** The 3 lessons Pro members finish first
**Preview:** Quick wins, all under 12 minutes.

Hi {{first_name}},

When people join Pro, these are the lessons they reach for first:

1. **[REAL LESSON 1 from analytics]**: [one-line outcome]
2. **[REAL LESSON 2]**: [one-line outcome]
3. **[REAL LESSON 3]**: [one-line outcome]

*(Fill from the completion dashboard monthly. Until there's data, use these defaults: "Teach AI your writing style" (Writing & Email, L2), "Clean messy data with AI" (Spreadsheets, L2), "Make the AI ask you questions first" (Prompting, L4).)*

[IF has_testimonial]
"{{testimonial_quote}}" ({{testimonial_name}}, {{testimonial_role}}, shared with permission)
[END]

Each one takes less time than a coffee break and leaves you with something you'll reuse every week.

**→ [Unlock all courses]({{checkout_url}})**

{{founder_first_name}}

---

### C4 · Trigger + 8 days (last email in the sequence)
**Subject:** Last note about Pro (then I'll stop)
**Preview:** 14-day money-back guarantee, no questions asked.

Hi {{first_name}},

This is my last email about Pro. After this you'll just get our weekly skills newsletter.

If you've been on the fence, here's the risk-free version: **join, use it for 14 days, and if it's not worth it, reply to any email and we'll refund you in full.** No questions, no forms.

[IF founding_open]
And if you go annual now, you lock in the **Founding Member price: $149 for your first year** (standard $199). It ends at 1,000 members or on {{founding_close_date}}, whichever comes first, and {{founding_spots_left}} of 1,000 spots are left.
[ELSE]
The annual plan is $199/year, about 43% less than paying monthly.
[END]

Using a work learning budget? Reply "expense" and I'll send you a one-paragraph request template and an invoice-ready receipt.

**→ [Go Pro]({{checkout_url}})**

Either way, thanks for learning with us.

{{founder_first_name}}

---

## 3. Abandoned checkout (2 emails)

**Trigger:** `checkout_start` with no `purchase` within 60 minutes. **Exit:** purchase. Only send if the user consented to marketing email or the jurisdiction allows transactional follow-up; otherwise only send A1 as a service message with no promotional content.

### A1 · 1 hour after the abandoned checkout
**Subject:** Your checkout is saved
**Preview:** Pick up right where you left off.

Hi {{first_name}},

Looks like you started signing up for **{{plan_name}}** ({{plan_price}}) but didn't finish. No pressure. We saved your spot.

**→ [Finish checkout]({{checkout_url}})**

If something got in the way, reply and tell me. Common ones:
- **"Is there a trial?"** No, but there's something better: a **14-day money-back guarantee**. Use everything, and if it's not for you, we'll refund you in full.
- **"Can work pay for this?"** Yes. Reply "expense" and I'll send a request template and a proper receipt.
- **"Monthly or annual?"** Annual is about 43% less over a year. Monthly is fine if you want to try a month first.
- **"Did the payment fail?"** Reply and we'll sort it out.

{{founder_first_name}}

---

### A2 · 24 hours after the abandoned checkout
**Subject:** One question before you decide
**Preview:** What would make SkillSprint worth it for you?

Hi {{first_name}},

Quick one: what would you need to see to feel confident about Pro?

Reply in one line. If we've got it, I'll point you to it. If we don't, you've just told us what to build.

In the meantime, here's what you'd unlock:
- every course in both tracks, plus new ones monthly
- the AI tutor for when you're stuck
- a verifiable certificate for every course you finish

[IF founding_open]
Your Founding Member price ($149 for the first year) is still available: {{founding_spots_left}} spots left, and the offer closes on {{founding_close_date}} at the latest.
[END]

**→ [Return to checkout]({{checkout_url}})**

{{founder_first_name}}

---

## 4. Certificate earned → share + referral (2 emails)

**Trigger:** `certificate_earned`. Applies to free (AI Quickstart) and Pro certificates.

### CE1 · Immediately
**Subject:** You earned it: your {{certificate_title}} certificate
**Preview:** Verify it, share it, add it to LinkedIn in one click.

Hi {{first_name}},

Congratulations. You passed the **{{certificate_title}}** exam and completed the project. That's real work.

**Your certificate:** [{{verify_url}}]({{verify_url}})
Anyone with that link can see what you were tested on, when, and your certificate ID.

**→ [Add to LinkedIn in one click]({{linkedin_add_url}})**

If you'd like to post about it, here's a starting point. Rewrite it in your own words, because that always reads better:

> I just earned the {{certificate_title}} certificate from SkillSprint. The most useful thing I learned: [ONE SPECIFIC SKILL, e.g. "the 5-part prompt"]. I've already used it for [REAL TASK]. Verify it here: {{verify_url}}

Tag SkillSprint if you post, and we'll cheer you on (with your permission, we may feature your post).

{{founder_first_name}}

---

### CE2 · 3 days after CE1
**Subject:** Give a friend a month of Pro (and get one)
**Preview:** Plus: what to learn next.

Hi {{first_name}},

Two things now that you've earned your **{{certificate_title}}** certificate.

**1. Give a month, get a month.**
Know someone who'd get value from this? Send them your link. When they subscribe to any paid plan, **you both get a $29 account credit**, worth a month of Pro. Yours applies to your next payment, or to your first one if you're on the free plan.

**→ Your link: {{referral_url}}**

**2. Your next skill.**
[IF certificate_course = ai-quickstart]
Most people go to [Prompting That Works](/courses/prompting-that-works) next. It makes everything else you do with AI better. Lesson 1 is free.
[ELSE]
Based on {{course_title}}, people often take {{recommended_course_title}} next: [start it here]({{recommended_course_url}}).
[END]

{{founder_first_name}}

---

## 5. Teams lead nurture (3 emails)

**Trigger:** `/teams` form submitted, a "Teams" reply to outreach, or a Pro user from a company domain who invites a colleague. **Exit:** a booked call or a Teams purchase. A human (the founder) personally follows up on any lead with more than 20 seats within 1 business day, outside this sequence.

### T1 · Immediately
**Subject:** A 4-week AI rollout for {{company_name}}
**Preview:** A plan your team will actually finish.

Hi {{first_name}},

Thanks for your interest in SkillSprint for {{company_name}}. Here's the rollout we recommend. It's designed around 10-minute lessons, so nobody has to find a free afternoon:

- **Week 1, baseline:** everyone takes AI Quickstart (about an hour in total). It covers what AI is good and bad at, fact-checking, and what never to paste.
- **Week 2, one course per role:** marketing → AI for Marketing; ops → No-Code Automation; engineers → AI Coding Assistants.
- **Week 3, apply:** a 30-minute team show-and-tell. Everyone brings one workflow they've improved.
- **Week 4, prove:** certificates, which you see in the admin dashboard.

**Teams pricing:** $25 per seat per month, billed annually, minimum 3 seats. Every course, the AI tutor, all certificates, and an admin progress dashboard. The 14-day money-back guarantee applies.

Want to talk it through? **→ [Book 20 minutes with me](/teams?utm_source=newsletter&utm_medium=email&utm_campaign=teams-nurture&utm_content=t1)**

{{founder_first_name}}

---

### T2 · Day 3
**Subject:** "Is it safe?" and "will they finish?"
**Preview:** The two questions every team lead asks.

Hi {{first_name}},

The two questions we hear from every team lead:

**"Is it safe?"** Every AI at Work course includes practical lessons on data privacy and verifying AI output. Your team learns what never to paste into AI tools and how to catch hallucinations. Our lessons teach people to follow *your* company's AI policy and approved tools, not to work around them.

**"Will they actually finish?"** Lessons are 6–12 minutes and end with a task on real work, so they fit between meetings. You'll see who's started, who's finished and who's certified in the admin dashboard, without chasing anyone.

One more thing people like: certificates have public verification pages, so when your team shares them, it reflects well on {{company_name}} as a place that invests in skills.

**→ [See how Teams works](/teams?utm_source=newsletter&utm_medium=email&utm_campaign=teams-nurture&utm_content=t2)**

{{founder_first_name}}

---

### T3 · Day 7
**Subject:** Start with a free AI baseline for your team?
**Preview:** No cost, no install. 2 weeks.

Hi {{first_name}},

If you'd like to see how your team engages before committing, here's our pilot:

1. Your team takes **AI Quickstart**, free for everyone, over 2 weeks.
2. I run a **30-minute live kickoff** for the group (a human host, not an AI).
3. With your team members' consent, you get a **summary**: who started, who finished, who earned the certificate, and which role-specific course I'd recommend next for each group.

If it goes well, Teams starts at 3 seats. If it doesn't, you've still given your team a free, useful baseline.

**→ [Book the kickoff](/teams?utm_source=newsletter&utm_medium=email&utm_campaign=teams-nurture&utm_content=t3)** or just reply with a couple of times that work.

{{founder_first_name}}

---

## 6. Win-back after cancel (2 emails)

**Trigger:** the subscription access period ends after a cancellation (not at the moment of cancelling; they still have access until then). **Suppress** if they cancelled through a refund within the guarantee window *and* marked "not for me" in the exit survey; send WB1 only, with no offer.

### WB1 · 3 days after access ends
**Subject:** Your progress is saved, {{first_name}}
**Preview:** Plus: what's changed since you joined.

Hi {{first_name}},

Your Pro access has ended. Your progress, notes and certificates are all saved, and your certificates stay verifiable forever.

You still have the free tier: all of AI Quickstart, lesson 1 of every course, and all our guides.

Could you help us with one thing? **Reply with the one reason you left.** Too expensive, not enough time, didn't need it, missing a topic? One line is plenty. I read every reply, and it directly changes what we build.

{{founder_first_name}}

---

### WB2 · 30 days after access ends
**Subject:** New since you left: {{new_courses_list}}
*(Fallback: "What's new at SkillSprint this month")*
**Preview:** And a small thank-you if you come back.

Hi {{first_name}},

Since you left, we've added:
- {{new_course_1}}
- {{new_course_2}}
- {{updated_lessons_count}} refreshed lessons for tools that changed

*(Pull from the changelog. Never send this email in a month with nothing new; skip to the following month instead.)*

If you'd like to come back, rejoin on the annual plan within the next 14 days and **we'll add a month free**, so you get 13 months for the price of 12. Your old progress picks up exactly where you left it.

**→ [Rejoin SkillSprint](/pricing?utm_source=newsletter&utm_medium=email&utm_campaign=winback&utm_content=wb2)**

And if not, no hard feelings. Our weekly newsletter will keep sending you one free skill a week, unless you'd rather we didn't (unsubscribe below).

{{founder_first_name}}
