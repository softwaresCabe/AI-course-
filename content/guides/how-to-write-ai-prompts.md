---
title: How to Write AI Prompts: The 5-Part Formula
description: Write AI prompts that work the first time. Learn the 5-part formula (role, task, context, format, constraints) with before/after examples and templates.
course: prompting-that-works
keywords: [how to write ai prompts, prompt formula, chatgpt prompt examples, prompt template, few shot prompting]
date: 2026-12-12
---
If AI keeps handing you bland, generic answers, the fix is rarely a better tool or a secret phrase. It's a better brief. This guide gives you a five-part formula for writing prompts that get usable output on the first or second try, plus three techniques that make any prompt stronger. Everything here works in ChatGPT, Claude, Gemini or Copilot.

## Why vague prompts get vague answers

Imagine handing a smart new colleague a sticky note that says "write a post about our launch." They'd have a dozen questions. Which launch? For whom? How long? What tone? Which platform? An AI assistant has the same questions, but instead of asking, it usually guesses. The guess is the most generic version of the request, because generic is the safest bet when you know nothing.

**Every missing detail in your prompt becomes a guess in the output.** So the goal isn't to write *longer* prompts. It's to fill in the details the AI can't know.

## The 5-part prompt formula

A complete prompt answers five questions. You don't need labels or a rigid order, but checking all five takes seconds and fixes most bad output.

| Part | Question it answers | Example |
|---|---|---|
| **Role** | Who should the AI act as? | "You're an experienced B2B email marketer." |
| **Task** | What exactly should it produce? | "Write 3 subject lines for our webinar invitation." |
| **Context** | What does it need to know that it can't guess? | "Audience: IT managers at mid-size companies. Topic: cutting cloud costs. Date: Thursday, 2pm ET." |
| **Format** | What should the output look like? | "A numbered list. Each under 50 characters." |
| **Constraints** | What should it avoid or always do? | "No exclamation marks. No buzzwords like 'unlock' or 'supercharge.'" |

**Role** sets the expertise and vocabulary. **Task** should be a verb plus a concrete deliverable ("draft," "compare," "summarize into"). **Context** is where most of the quality comes from: audience, goal, background facts, what's been tried. **Format** saves you a round of reformatting. **Constraints** prevent the predictable mistakes.

Here's the whole prompt assembled:

```text
You're an experienced B2B email marketer.
Write 3 subject lines for our webinar invitation.
Audience: IT managers at mid-size companies. The webinar is about cutting
cloud costs without slowing down engineering. It's Thursday at 2pm ET.
Format: a numbered list, each under 50 characters.
Constraints: no exclamation marks, no buzzwords like "unlock" or "supercharge."
```

Compare that with "write subject lines for our webinar." The first will get you something an IT manager might open. The second will get you "Unlock the Power of the Cloud!"

## A worked example: before and after

Marcus, a project manager at Northwind Outfitters, needs to update stakeholders on a delayed warehouse system rollout.

**Before:**

```text
Write an update about the project delay.
```

The output was 300 words of vague reassurance ("we're working diligently to resolve challenges") with no dates, no cause and no ask.

**After:**

```text
Role: You're a project manager writing to senior stakeholders.
Task: Write a status update about a delay in our warehouse system rollout.
Context: Go-live moves from May 6 to May 20. Cause: the vendor's security
review found an issue with user permissions; the fix is in testing now.
Impact: the Denver warehouse keeps the old system 2 extra weeks; no customer
impact expected. I need the stakeholders to approve 40 extra hours of
vendor support by Friday.
Format: subject line, then under 150 words: the new date in the first
sentence, then cause, impact, and the decision I need, as short paragraphs.
Constraints: plain language, no blame, no more than one apology.
```

The second output needed one small edit. Notice that most of the "after" prompt is context: facts only Marcus knows. That's normal. **The formula's job is to pull those facts out of your head and onto the page.**

## Three techniques that make any prompt better

### 1. Show examples instead of describing style

Adjectives like "punchy," "professional" or "friendly" mean different things to different people, and to an AI. Examples are unambiguous.

```text
Here are two product descriptions in the style I want:
[EXAMPLE 1]
[EXAMPLE 2]
Match their length, structure and tone. Write one for: [PRODUCT + KEY FACTS]
```

This is called **few-shot prompting**. Two tips: pick examples on *different* topics so the AI copies the style rather than the content, and always supply the facts yourself. Our [few-shot prompting guide](/guides/few-shot-prompting-examples) has templates for matching a style and for sorting data.

### 2. Make the AI ask you questions first

For big or fuzzy tasks, like a project plan, a job description or a proposal, add this line to the end of your prompt:

```text
Before you start, ask me up to 5 questions you need answered to do this
well. Number them, ask them all at once, then wait for my answers.
```

You'll answer in shorthand in a minute, and the questions often reveal decisions you hadn't made yet.

### 3. Iterate with specific follow-ups

Your first output is a draft, not a verdict. Vague follow-ups ("make it better") produce random changes. Specific follow-ups produce targeted fixes:

- "Shorten paragraph two to one sentence. Keep everything else."
- "The tone is too formal for a peer. Rewrite as if to a friendly colleague."
- "You assumed the budget is approved. It isn't. Rewrite with that in mind."
- "Give me two more options for the opening line, both under 12 words."

If you're on your fourth follow-up, stop and rewrite the original prompt with what you've learned. That's usually faster.

## Prompt templates to save

**General-purpose template:**

```text
Role: You're [EXPERTISE].
Task: [VERB] [DELIVERABLE].
Context: [AUDIENCE], [GOAL], [KEY FACTS], [WHAT'S BEEN TRIED].
Format: [STRUCTURE, LENGTH, SECTIONS].
Constraints: [AVOID], [ALWAYS], [TONE].
```

**Summarize for a specific reader:**

```text
Summarize the document below for [READER] who needs to [DECISION/ACTION].
Give: the 3 points that matter most to them, anything that needs their
action with deadlines, and open questions. Under 150 words. Quote the
document for any number you mention.
[PASTE]
```

For questions about a longer file, use our [prompt for getting quoted answers from a PDF](/guides/chat-with-pdf-ai).

**Brainstorm with criteria:**

```text
Give me 10 ideas for [GOAL] for [AUDIENCE]. Constraints: [BUDGET/TIME/RULES].
For each idea: one line on what it is, and one line on why it fits.
Then pick the 3 strongest and explain your criteria.
```

Keep the prompts that work in a document (a personal **prompt library**). After a few weeks you'll have a toolkit for most of your recurring tasks. If you run one of them every day, check whether it's [worth automating](/guides/what-to-automate-with-ai).

## Pitfalls to avoid

- **Assuming the AI knows your situation.** It doesn't know your company, your boss or your project unless you tell it, or unless you're using a tool your company has set up with that context.
- **Putting sensitive data in the context.** Context is powerful, but don't paste personal data, credentials or confidential numbers into tools your company hasn't approved. Use placeholders, and see [how to redact before you paste](/guides/what-not-to-share-with-ai-at-work).
- **Trusting confident output.** A well-written answer can still contain wrong facts. Verify numbers, names and claims before you use them.
- **Chasing magic phrases.** Tricks come and go as models change. Clear briefing keeps working.

## Keep going

The five-part formula is the foundation, but prompting gets much more powerful once it becomes a habit: knowing when to use examples, how to fix a bad output in one follow-up, and how to build a reusable library. [Prompting That Works: The 5-Part Formula](/courses/prompting-that-works) covers all of it in five lessons of about 10 minutes each, with an exercise on your own real tasks in every one. The first lesson is free.
