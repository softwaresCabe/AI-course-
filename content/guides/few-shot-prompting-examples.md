---
title: Few-Shot Prompting: Why Examples Beat Adjectives
description: Few-shot prompting means showing AI two or three examples instead of describing what you want. Learn how to pick them, with templates you can copy today.
course: prompting-that-works
keywords: [few shot prompting, few shot prompting examples, zero shot vs few shot, prompt examples, chatgpt match my style]
date: 2026-12-28
---
Ask an AI for something "punchy but professional" and you'll get its best guess at what those words mean. Show it two pieces of writing you like and there's far less to guess. That's few-shot prompting, and it's one of the most reliable ways to control the style, structure and consistency of AI output. It works in ChatGPT, Claude, Gemini, Copilot or any similar assistant.

## What few-shot prompting means

**Few-shot prompting is including a few examples of the output you want in your prompt.** The "shots" are the examples:

| Approach | What you give the AI | Good for |
|---|---|---|
| **Zero-shot** | Instructions only | Simple tasks, or when any reasonable format will do |
| **One-shot** | Instructions plus one example | Showing a fixed format, such as a table layout |
| **Few-shot** | Instructions plus two or more varied examples | Matching a style, or sorting things the same way every time |

You aren't training the model. The examples only shape the conversation they're in, so you'll need to include them again next time, or save them in a template.

## Why examples beat adjectives

"Friendly," "concise" and "on-brand" mean something different to everyone who reads them. Stack up several and they start to pull against each other: how casual can "casual but professional" be?

An example settles those questions at once. It shows sentence length, structure, vocabulary, what gets left out and how things end. **You'd struggle to describe all of that, but you can paste it in seconds.**

## How to choose good examples

1. **Use two or three.** With only one, the AI may copy it too literally. Many more mostly makes the prompt longer.
2. **Vary the topic and keep the style.** If all your examples are about tents, tents will creep into everything.
3. **Pick only work you'd be happy to get back.** Typos, clichés and wrong labels get copied too.
4. **Label them clearly** so the AI can tell the examples from the new request.
5. **Say what to copy and what to leave alone.** Usually that's "match the tone, length and structure; don't reuse the topics or facts."

Strip out names, contact details and anything confidential first. Real emails make great examples, but they need the same care as anything else you paste. Our guide on [what not to share with AI at work](/guides/what-not-to-share-with-ai-at-work) shows how.

## Template 1: match a writing style

```text
Write [WHAT YOU NEED] using the facts below. Match the tone, length and
structure of these examples. Don't reuse their topics or facts.

Example 1:
[PASTE]

Example 2:
[PASTE]

Facts for the new one:
[KEY FACTS]

If a fact is missing, write [NEEDED] instead of inventing it.
```

### Worked example

Northwind Outfitters, a fictional outdoor retailer, writes short, dry product blurbs. Asking for "a fun, concise product description" gets something that could be for any shop. Here's the few-shot version:

```text
Write a product blurb using the facts below. Match the tone, length and
structure of these examples. Don't reuse their topics or facts.

Example 1:
The Ridgeline Mug holds 12 ounces and survives being dropped on granite.
We checked. Dishwasher safe, unlike your old one.

Example 2:
Trail socks with a cushioned heel and no opinions about your pace.
Merino blend. Wash cold and they'll outlast your boots.

Facts for the new one:
Headlamp. 300 lumens. Red-light mode. Rechargeable by USB-C. Weighs 2.6 oz.

If a fact is missing, write [NEEDED] instead of inventing it.
```

The kind of result to expect:

> A 300-lumen headlamp that weighs 2.6 ounces, so your neck won't file a complaint. Red-light mode for tentmates who are already asleep. Recharges by USB-C.

The prompt never says "dry" or "short." The examples carry that. Every specification comes from the facts you supplied, which is exactly what you should check before publishing.

## Template 2: sort things consistently

Few-shot prompting is just as useful for **classification**: tagging survey comments, support tickets, leads or expenses. Rules sound clear until you meet the edge cases. Examples show where the line is.

```text
Label each comment as DELIVERY, PRODUCT, PRICE or OTHER.
Reply with the comment number and one label per line, in the same order.
If a comment fits two labels, choose the main cause of the complaint.

Examples:
"Arrived four days late" -> DELIVERY
"The zipper broke on day two" -> PRODUCT
"Same jacket is cheaper elsewhere" -> PRICE
"Do you have a store in Denver?" -> OTHER
"Box was crushed and the lantern inside was cracked" -> DELIVERY

Comments:
1. [PASTE]
2. [PASTE]
```

Look at the last example. A cracked lantern sounds like a product problem, but the crushed box points to shipping. **One tricky example teaches the boundary better than a paragraph of definitions.** Include at least one example per label, plus the edge case your team argues about.

Then check a sample by hand before you use the totals. If you find a wrong label, add that comment as a new example and run it again.

## Template 3: get a fixed format

When you need the same layout every time, one example is often enough:

```text
Turn each update into this format:

Example input: "Finished the vendor list, waiting on legal, demo is Tuesday"
Example output:
Done: Vendor list
Blocked: Waiting on legal
Next: Demo on Tuesday

If something wasn't mentioned, write "Not stated."

Updates:
[PASTE]
```

"Not stated" matters. Without it, the AI may fill an empty line with something that sounds reasonable and isn't true.

## When you don't need examples

- **Quick, low-stakes tasks.** A synonym or a one-line summary doesn't need three samples.
- **You want fresh ideas.** Examples narrow the output. For brainstorming, that's the opposite of what you want.
- **The problem is missing facts.** Examples teach style, not truth. If the output is vague because the AI doesn't know your situation, add context with the [5-part prompt formula](/guides/how-to-write-ai-prompts).

## Fixing common problems

- **The output copies phrases from your example.** Add a second, different example and the line "copy the style, not the wording."
- **It borrows facts from your examples.** Separate the sections clearly and repeat "use only the facts for the new one."
- **The style drifts in a long chat.** Paste the examples again, or start a new chat with the full prompt.
- **Labels are inconsistent.** Check whether your own examples contradict each other. They often do.

## Save the examples that work

Good examples are worth more than clever wording, so keep them. Save each prompt with its examples, a name and a line on when to use it. Building that library is part of [Prompting That Works](/courses/prompting-that-works), along with fixing weak output through targeted follow-ups.

## Keep going

Take the last piece of AI output that sounded wrong. Find two examples of what right looks like, paste them into template 1 and compare the results. To practice with exercises on your own work, take [Prompting That Works: The 5-Part Formula](/courses/prompting-that-works). It's five short lessons taught by Theo, one of our AI teachers, and lesson 1 is free.
