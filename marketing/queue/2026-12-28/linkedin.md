# LinkedIn posts, week of 2026-12-28 (L21–L28)

**Status: Approved 2026-12-28, not posted.** Posting rules: `marketing/linkedin-posts.md`. Replace `[link]` with the path shown, on wrenstep.com, plus `?utm_source=linkedin&utm_medium=social&utm_campaign=li-post&utm_content=lNN` (use `li-carousel` for L27).

Founder posts contain no personal stories, because we can't write those for Kevin. Kevin can add a real one before posting.

## Founder account (Kevin)

### L21 · H · Founder · Skip the AI resolution
"Use AI more" is a resolution. It'll last about as long as most resolutions do.

Here's a version with a better chance:

**"When [moment], I'll use AI to [task]."**

- When a thread passes 10 messages, I'll ask for a summary before I read it.
- After every client call, I'll turn my notes into action items.
- Before any email longer than a paragraph, I'll write bullets and ask for a first draft.

The moment is the important half. It already happens in your week, so you don't have to remember to "use AI." You just notice the cue.

Pick three. Keep the prompts in one file. For two weeks, log the minutes with and without AI, and count the time you spend checking. Then keep what earned its place and drop the rest.

Dropping one isn't failure. It's the log doing its job.

This is the last lesson of our AI Quickstart course, and the whole course is free: [link]

*Link: `/courses/ai-quickstart`*

---

### L22 · C · Founder · Give AI permission to leave a blank
The most underrated instruction you can give an AI isn't "be creative" or "think step by step."

It's **"if it wasn't covered, write NOT DISCUSSED."**

Ask AI to fill in a form from messy notes and it tends to fill in the form. All of it. Budget never came up on the call? There's a budget field, so you may get a budget.

It isn't being sneaky. You gave it a box, and nobody said the box could stay empty.

The same fix works in a lot of places:
- Meeting notes: "No owner stated? Write UNASSIGNED."
- Research: "Not in the document? Say so."
- Slides: "Missing a figure? Write [NEED DATA]."

And the blanks turn out to be the useful part. They're the questions to ask next.

You still have to check the filled boxes. But a visible gap is a much better problem than a confident guess.

We teach this in our AI for Sales & Customer Success course. Lesson 1 is free: [link]

*Link: `/courses/ai-sales-success`*

---

### L23 · C · Founder · Hours saved aren't money saved
"AI will save this team 20 hours a week."

Before that goes on a slide, ask two questions.

**Who checks the output?** Review takes time. Subtract it.
**Will everyone use it every time?** They won't, especially at first. Multiply by a realistic adoption rate.

An illustrative example: 40 hours of work, 50% faster, is 20 hours. Take off 6 for review and you have 14. At 70% adoption, it's about 10.

Ten hours a week is a good result. It only looks like a failure if you promised 20.

Then comes the question that gets skipped: **where do the 10 hours go?** Unless overtime or headcount actually changes, that isn't cash. It's capacity. "We'll spend it calling at-risk accounts" is a plan. "We'll save $X" usually isn't.

Smaller number, stronger case.

If you're planning AI work for next year, lesson 1 of our course for managers is free: [link]

*Link: `/courses/ai-for-leaders`*

---

### L24 · H · Founder · Builder: the ticket is the bug
"Add rate limiting to the API."

A coding agent can satisfy that ticket a dozen ways. In-memory counter. New Redis dependency. Per IP. Per key. All reasonable, and most of them not what you meant.

Vague tickets don't produce errors. They produce **plausible wrong code**, which is harder to spot.

Five lines fix most of it:

1. **Goal:** each API key gets at most 60 requests a minute.
2. **Context:** follow the pattern in `src/middleware/auth.ts`.
3. **Constraints:** no new dependencies; must work with 2+ servers.
4. **Done when:** request 61 within a minute returns a 429 with Retry-After.
5. **Out of scope:** admin routes.

Then: "Before writing any code, reply with a short plan."

If you only add one line, make it the second. Pointing at a real file beats a paragraph describing your conventions.

A good spec also helps the human who picks up the ticket. That was always true. Agents just make the cost of skipping it more obvious.

From lesson 2 of Ship Faster with AI Coding Assistants. Lesson 1 is free: [link]

*Link: `/courses/ai-coding-assistants`*

---

## Company page

### L25 · H · Company · What color is it?
*Post only after guide #15 is published.*

Before you paste something into an AI tool at work, ask one question: **what color is this?**

🟢 **Green:** public or harmless. Published copy, a generic how-to question. Any AI tool your company allows.
🟡 **Yellow:** internal, not sensitive. Draft plans, anonymized feedback. Approved tools only, on your work account.
🔴 **Red:** personal data, health or pay details, passwords, confidential deals. Keep it out, unless a specific tool is cleared for it.

Can't decide? Treat it as red and ask.

Red doesn't have to mean "no help." AI usually needs the shape of the problem, not the names in it. Swap people for roles, round the numbers and remove the identifiers. Do that *before* you paste, not by asking the AI to do it.

Your company's own policy comes first. If you don't have one, that's worth raising.

Our free guide has a copyable template, a worked example and what to do if you've already pasted something: [link]

*Link: `/guides/what-not-to-share-with-ai-at-work`*

---

### L26 · H · Company · Keep, Change, Add
"Make it better" is an easy follow-up to type into an AI chat, and one of the least useful.

Better how? The AI guesses, rewrites everything, and loses the paragraph you liked.

Try three words instead:

**KEEP** what works. "Keep the responsibilities list."
**CHANGE** the exact problem, with a reason. "Make the tone plain, because our applicants have seen a lot of overhyped job ads."
**ADD** the missing facts. "Shifts are Sunday to Thursday, 10pm to 6:30am."

The reason matters more than it looks. It helps the AI fix similar problems you didn't point out.

And if round four is worse than round two, stop. Fold your fixes into one new prompt and start a fresh chat.

From lesson 3 of Prompting That Works, narrated by Theo, our AI teacher. Lesson 1 is free: [link]

*Link: `/courses/prompting-that-works`*

---

### L27 · CAR · Company · Examples beat adjectives (carousel)
*Post only after guide #16 is published.*

**Post text:**
"Punchy but professional" means something different to everyone who reads it. That includes the AI.

9 slides on few-shot prompting: how to show AI what you want instead of describing it.

The full guide is free, with three templates to copy: [link]

*Link: `/guides/few-shot-prompting-examples`*

**Slides** (accent color #0EA5E9, Theo's avatar with the "AI teacher" tag):
1. **Cover:** "Stop describing the style. Show it."
2. **The problem:** "'Fun, concise, on-brand' = three guesses"
3. **The technique:** "Few-shot prompting: put 2–3 examples in your prompt"
4. **Rule 1:** "Same style, different topics. Otherwise the topic leaks in."
5. **Rule 2:** "Only use examples you'd be happy to get back. Flaws get copied too."
6. **Rule 3:** "Say what to copy: 'Match the tone, length and structure. Don't reuse the topics or facts.'"
7. **It sorts, too:** "'Arrived four days late' → DELIVERY. 'The zipper broke' → PRODUCT. Add one tricky case."
8. **Before you paste:** "Remove names and private details. Then check the facts in what comes back."
9. **CTA:** "Prompting That Works. Lesson 1 free."

---

### L28 · C · Company · The disclosure test
Should you tell people you used AI? One question settles most cases:

**Would this person feel misled if they found out later?**

Polished your own email? Probably fine.

Say it up front when:
→ AI is talking directly to your customers
→ the work is presented as someone's personal expertise
→ a contract, client or regulation requires it
→ an AI image could pass for a real person or event

Plain words are enough: "We drafted this with AI assistance. Our team reviewed and verified every figure." Only say the second sentence if it's true.

We hold ourselves to the same test. Our course teachers are AI, with synthetic voices, and we label them that way.

This is practical guidance, not legal advice. Rules vary by place and industry, so check yours.

From lesson 3 of Use AI Safely at Work. Lesson 1 is free: [link]

*Link: `/courses/ai-safe-at-work`*
