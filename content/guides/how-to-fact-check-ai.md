---
title: How to Fact-Check AI Answers and Catch Hallucinations
description: AI can be confidently wrong. Learn why hallucinations happen, the 3 things to always check, and a 5-step fact-check workflow with prompts you can copy.
course: ai-quickstart
keywords: [how to fact check ai, ai hallucinations, chatgpt wrong answers, verify ai sources, ai fact checking]
date: 2026-12-12
---
AI assistants are often right, and they're very good at *sounding* right. That's the problem. When an assistant gets something wrong, it doesn't hesitate or hedge. It gives you a fluent, specific, confident answer that happens to be false. This guide explains why that happens, which claims are most likely to be wrong, and a five-step workflow for checking AI output before it goes anywhere with your name on it.

## What a hallucination actually is

A "hallucination" is when an AI model produces information that sounds plausible but isn't true: a statistic nobody measured, a quote nobody said, a study that doesn't exist, a feature a product doesn't have.

It happens because of how these models work. A language model generates text by predicting what's likely to come next, based on patterns learned from huge amounts of writing. Most of the time, likely text and true text line up. But when the model doesn't have reliable information, for example about a niche topic, a recent event or a precise number, it still produces likely-*sounding* text. **Fluency isn't evidence.** A made-up statistic is written in exactly the same confident tone as a real one.

Newer models and tools that search the web or read your documents hallucinate less, but none of them have eliminated it. Treat every AI answer as a well-written first draft from a smart colleague who sometimes fills gaps without telling you.

## The three things to always check

Not every sentence needs the same scrutiny. Focus your checking where errors are most common and most costly.

**1. Numbers.** Statistics, percentages, dates, prices, sample sizes, growth rates. Specific numbers feel trustworthy precisely because they're specific. "Studies show 73% of managers…" is exactly the kind of sentence that's easy to generate and hard to source. **Find the original source yourself**, not just a page that repeats the number.

**2. Names and quotes.** Who said it, who wrote it, which company did it. AI can attribute a real quote to the wrong person, paraphrase and present it as a direct quote, or invent a plausible-sounding one. If a quote is going into something public, find it in the original source.

**3. Citations and links.** AI can generate references that look real (correct format, plausible authors, believable titles) but don't exist, or that exist but don't say what the AI claims. **Open every link and read the relevant part.** A citation you haven't opened isn't a citation, it's decoration.

## A five-step fact-check workflow

Use this whenever AI output will be shared, published or used for a decision.

### Step 1: Ask for the claims to be separated out

Before checking anything, make the claims visible:

```text
List every factual claim in your answer above as a numbered list.
For each one, say where it comes from and how I could verify it.
Mark any claim you can't point to a specific source for as UNVERIFIED.
```

This won't catch everything (the AI can be wrong about its own sources too), but it turns a smooth paragraph into a checklist, and the claims marked UNVERIFIED are your first suspects.

### Step 2: Triage by risk

Not every claim matters equally. Check first:

- anything that'll appear in front of customers, executives or the public
- numbers that drive a decision
- anything legal, medical, financial or safety-related (and for those, involve a qualified human)
- anything about a specific named person or company

General background ("email open rates vary by industry") needs less scrutiny than a specific claim ("our industry's average open rate is 41%").

### Step 3: Verify outside the chat

This is the step that actually works. **Asking the AI "are you sure?" isn't verification.** It may simply agree with you or double down. Instead:

- **Go to the source.** Open the link, find the report, search the original publication.
- **Read laterally.** Search for the claim in a new browser tab and see what several independent, reputable sources say.
- **Check the date.** A correct statistic from years ago may be wrong today.
- **Check the context.** Does the source say what the AI says, or something narrower? "Up to 40%" and "40%" aren't the same claim.

### Step 4: Ground the AI in a source you trust

When you have the right document, make the AI work from it instead of from memory. Here's the short version; our guide to [asking AI questions about your own documents](/guides/chat-with-pdf-ai) has a fuller prompt and a worked example.

```text
Answer using ONLY the attached document. For each point, quote the
exact sentence you're relying on. If the answer isn't in the document,
say "Not in the document." Don't use outside knowledge.
```

Grounding doesn't make errors impossible. The AI can still misread or over-summarize. But every claim now comes with a quote you can check in seconds.

### Step 5: Fix, cut or label

For each claim, do one of three things:

- **Fix it** with the verified number or wording, and link the real source.
- **Cut it** if you can't verify it and the piece works without it. That's usually the right call.
- **Label it** honestly if you must keep it: "an estimate," "according to one survey," "we haven't independently verified this."

## A worked example

Sam, a marketing manager at Northwind Outfitters, asked an assistant for "three stats about outdoor gear buyers" for a pitch deck. It returned three confident bullets, each with a percentage and a named research firm.

Running the workflow:

- **Step 1** listed the three claims. The AI marked one as UNVERIFIED and gave "industry reports" as the source for the other two. That's not a source.
- **Step 3:** Sam searched for each claim. The first matched a real published survey, but it was five years old and covered all apparel, not outdoor gear. The second appeared nowhere. The third came from a real firm, but the actual figure was different.
- **Step 5:** He kept the third stat with the corrected number and a link, replaced the first with a more recent and more relevant source he found while searching, and cut the second.

Ten minutes of checking. One deck that won't fall apart when someone in the room asks "where's that from?"

## Pitfalls to avoid

- **Asking the AI to check itself.** "Are you sure?" can produce a confident yes or an unnecessary reversal. Verification needs an outside source.
- **Trusting a link because it exists.** Real URLs can still be misquoted. Read the part that supports the claim.
- **Checking only what looks wrong.** The most dangerous errors are the plausible ones. Use the three-category checklist, not your gut.
- **Pasting sensitive data to "verify."** Don't paste confidential documents into tools your company hasn't approved just to fact-check them. Here's [what to keep out of AI tools at work](/guides/what-not-to-share-with-ai-at-work).
- **Over-correcting into never using AI.** The goal isn't distrust. It's calibrated trust: use AI for drafts, structure and ideas, and verify the facts.

## Make it a habit

The fastest fact-checkers aren't the most skeptical people. They're the ones who check the same three things every time without thinking about it: **numbers, names and quotes, citations.** Run the workflow on your next three AI-assisted documents and it'll become automatic.

## Keep going

Fact-checking AI is one of six short lessons in [AI Quickstart: Get Real Work Done with AI Today](/courses/ai-quickstart), and the whole course is free, including the certificate. You'll also learn how AI assistants actually work, your first three practical wins, how to get answers from your own documents, what never to paste into an AI tool, and how to build a daily AI habit. Each lesson takes about 10 minutes and ends with a hands-on exercise.
