---
title: What to Automate with AI First: The 3-Question Audit
description: Find the best task to automate with AI first. Score your weekly tasks on three questions, work out the hours at stake, and copy a prompt that does the scoring.
course: no-code-ai-automation
keywords: [automate tasks with ai, what to automate with ai, ai workflow automation, automate repetitive tasks, no code ai automation]
date: 2027-01-04
---
The best task to automate first is rarely the most interesting one. It's usually something dull that takes a few minutes and happens all week. This guide shows you how to find it with three questions and one line of math, how to tell whether it needs AI at all, and how to write it up so it's ready to build.

## The common mistake: automating what's interesting

It's tempting to start with something impressive, like a monthly report that writes itself. But a report that takes an hour and runs 12 times a year can only ever give you back 12 hours. Copying form entries into a tracker for five minutes, 20 times a week, takes up about 87 hours a year.

**Start with what's frequent, not what's clever.**

## Step 1: list your repeat tasks

Write down everything you do at least weekly that involves moving, sorting, copying, summarizing or replying to information. Ten minutes is enough.

For each task, note how many times a week it happens and how many minutes it takes. Rough numbers are fine, but time one or two for real, because guesses can be a long way off.

## Step 2: score each task on three questions

Give each task 1 to 3 points per question.

| Question | 3 points | 2 points | 1 point |
|---|---|---|---|
| **Frequent:** does it happen often, in the same way? | Daily, same steps | Weekly, or the steps vary a bit | Monthly or less, or different every time |
| **Clear:** can you say "when X arrives, do Y"? | Obvious trigger, well-defined result | Mostly, with some exceptions | "Done" is a judgment call |
| **Safe:** what does a mistake cost? | Cheap, internal, easy to spot | Annoying, but fixable | Moves money, deletes data, or reaches a customer unchecked |

Then add them up:

- **7 to 9:** automate it now.
- **5 or 6:** automate the preparation, and have a person approve the result.
- **3 or 4:** leave it alone, or use a chat assistant when it comes up.

One rule overrides the total: **if a task scores 1 on Safe, a person approves every result**, even if the total is 7. Frequent and clear don't make a wrong refund any cheaper.

## Step 3: work out the hours at stake

```text
Hours per year = times per week × minutes each × 52 ÷ 60
```

This is the time the task takes up today, not the time you'll save. Someone still has to build the workflow, check its output and fix it when it breaks. Use the number to *rank* tasks, and be careful about promising it to your boss.

## A worked example

Here's the audit for the operations lead at Northwind Outfitters, a fictional outdoor retailer:

| Task | Per week | Min each | Frequent | Clear | Safe | Total | Hours/year |
|---|---|---|---|---|---|---|---|
| Copy wholesale inquiry forms to the tracker, tell sales | 20 | 5 | 3 | 3 | 3 | **9** | 87 |
| Sort the support inbox and draft first replies | 100 | 2 | 3 | 2 | 2 | **7** | 173 |
| Post the weekly stock summary | 1 | 15 | 2 | 3 | 3 | **8** | 13 |
| Issue refunds | 10 | 4 | 3 | 2 | 1 | **6** | 35 |
| Choose next season's range | Monthly | 180 | 1 | 1 | 2 | **4** | 36 |

How to read it:

- **Wholesale forms go first.** It has the top score, a mistake stays inside the company, and 87 hours is worth having.
- **The inbox goes second,** even though it takes more hours. Replies reach customers, so the workflow should save *drafts* for a person to send. Learn the tool on something safer.
- **The stock summary can wait.** It scores 8 but takes only 13 hours a year. A high score says a task is *suitable*. The hours say whether it's *worth it*.
- **Refunds keep a human.** Let the workflow gather the order details, and let a person press the button.
- **Choosing the range stays human.** It's judgment from start to finish.

## Let AI do the first pass

You can hand the scoring to ChatGPT, Claude or Gemini. Remove client names and anything confidential first.

```text
Help me decide which task to automate first. Score each task from 1 to 3:

- Frequent: 3 = daily, same steps. 2 = weekly, or steps vary a bit.
  1 = monthly or less, or different every time.
- Clear: 3 = obvious trigger and defined result. 2 = some exceptions.
  1 = "done" is a judgment call.
- Safe: 3 = mistakes are cheap and internal. 2 = annoying but fixable.
  1 = moves money, deletes data, or reaches a customer unchecked.

Totals: 7-9 automate now. 5-6 automate with human approval. 3-4 leave it.
If Safe is 1, always require human approval, whatever the total.
Hours per year = times per week × minutes each × 52 ÷ 60.

Return a table with the three scores, total, hours per year and a
one-line reason. If you don't have enough information to score
something, ask me instead of guessing. Then recommend one task to
start with and say what could go wrong.

My tasks (times per week, minutes each):
[LIST]
```

Treat the scores as a second opinion, and check the math. You know things the AI doesn't, such as which customer notices every small error.

## Does it need AI at all?

Often, no. A plain automation is excellent at moving tidy data: a dropdown value into a tracker, a new row into a chat message. It does the same thing every time, and it's easier to test.

**Add an AI step only where a person would otherwise have to read something messy and decide.**

| The step | Use |
|---|---|
| Copy the "Company size" field into the tracker | Plain automation |
| If the order is over $500, tell the sales lead | Plain automation |
| Work out what a free-text message is asking for | AI step |
| Summarize a long application in two lines | AI step |
| Draft a first reply | AI step, then a person |

Most useful workflows are a mix: plain steps at each end and one small AI step in the middle. Our course [No-Code AI Automation: Put Busywork on Autopilot](/courses/no-code-ai-automation) walks through building two of these, one for email and one for forms.

## Write the winner as one sentence

Before you open an automation tool, fill this in:

```text
When [TRIGGER], [DO THESE STEPS], and [PERSON] checks [WHAT] [HOW OFTEN].
```

For Northwind:

> When a wholesale inquiry form arrives, pull out the company, location and what they want to buy, add a row to the tracker and alert the sales channel, and the sales lead checks new rows each morning.

If you can't finish the sentence, the task isn't clear enough yet. If the last part is blank, you've found the workflow's weak spot: nobody would notice when it goes wrong.

## Pitfalls to avoid

- **Automating a broken process.** If people already argue about how the task should be done, settle that first.
- **Starting with the hardest task.** Your first workflow should be easy to build and easy to check.
- **Sending instead of drafting.** Keep a person between the AI and your customers until you've seen a long run of good output, and keep them there wherever mistakes are costly.
- **Assuming silence means success.** Connections expire and workflows stop without anyone noticing. Turn on failure alerts, and look at the run history every week.
- **Skipping the data check.** Your automation tool and its AI step both see whatever passes through. Check that your company allows it. [What not to share with AI at work](/guides/what-not-to-share-with-ai-at-work) explains how to sort your data.

## Not ready to build? Start with a prompt

Low-scoring tasks work fine in a normal chat with a saved prompt. Two places to start are [turning meeting transcripts into action items](/guides/ai-meeting-notes-action-items) and our [email prompt templates](/guides/chatgpt-prompts-for-email).

## Keep going

List ten tasks, score them, and write one sentence for the winner. That's a good use of your next half hour. Then take it further with [No-Code AI Automation: Put Busywork on Autopilot](/courses/no-code-ai-automation). Lesson 1 is free and walks you through this audit on your own tasks. The course is taught by Remy, one of our AI teachers.
