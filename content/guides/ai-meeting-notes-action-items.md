---
title: Turn Meeting Transcripts into Action Items with AI
description: Use AI to turn a meeting transcript into decisions, owners and deadlines without invented details. Copyable prompts, a worked example and privacy tips.
course: ai-meetings-research
keywords: [ai meeting notes, meeting transcript to action items, ai meeting summary, action items template, meeting minutes ai]
date: 2026-12-12
---
An hour-long meeting produces a transcript of 8,000 words or more, and almost nobody reads it. What people actually need is short: what did we decide, who's doing what by when, and what's still open. AI is very good at pulling that out, as long as you stop it from doing the one thing it does badly here: filling gaps with confident guesses. This guide gives you a prompt that produces reliable notes, a way to check them in two minutes, and the privacy basics.

## The hidden failure mode of AI meeting summaries

Ask an AI to "summarize this meeting" and you'll get something that reads well. The problem is what it invents to make it read well.

Someone says "we should probably look at pricing before the board meeting." In the summary, that becomes "**Action:** Maria to review pricing by Friday." Maria never agreed to that, and nobody said Friday. The AI just wanted every action to have an owner and a date, because that's what good meeting notes look like.

**The fix is to tell the AI explicitly what to do when information is missing**, and to separate what was decided from what was merely discussed.

## The prompt

```text
You're an experienced chief of staff taking meeting notes.
From the transcript below, produce:

1. DECISIONS: things the group explicitly agreed. One line each.
2. ACTION ITEMS: a table with columns Task | Owner | Due date | Quote.
   - Only include tasks someone explicitly took on or was assigned.
   - If no owner was stated, write UNASSIGNED.
   - If no date was stated, write NO DATE.
   - In the Quote column, copy the sentence from the transcript that
     supports the item, word for word.
3. OPEN QUESTIONS: things raised but not resolved.
4. RISKS OR CONCERNS: anything someone flagged as a worry.

Rules: don't infer owners or dates. Don't include discussion that didn't
lead to a decision or task. Keep the whole thing under 300 words,
excluding the quotes.

Transcript:
[PASTE TRANSCRIPT]
```

Three parts of this prompt do the heavy lifting:

- **UNASSIGNED and NO DATE** give the AI an honest alternative to guessing.
- **The Quote column** forces every action item to be grounded in something actually said, and makes checking fast.
- **Decisions vs. open questions** stops "we talked about X" from turning into "we decided X."

## A worked example

Here's a short excerpt from a Northwind Outfitters product meeting:

> **Dana:** So we're agreed, the spring catalog goes out March 3, not February 24.
> **Leo:** Yes. I'll tell the printer today.
> **Dana:** Great. We also need someone to redo the hiking boot photos, the current ones are too dark.
> **Amir:** Someone should check whether the new return policy is reflected on the order form.
> **Leo:** Good point. And we still haven't settled whether we include the kids' line.
> **Dana:** Let's decide that next week. Amir, can you get me sales numbers for the kids' line by Wednesday?
> **Amir:** Sure.

**The AI's output:**

**Decisions**
- The spring catalog ships March 3 (moved from February 24).

**Action items**

| Task | Owner | Due date | Quote |
|---|---|---|---|
| Tell the printer about the new date | Leo | Today | "I'll tell the printer today." |
| Kids' line sales numbers to Dana | Amir | Wednesday | "Amir, can you get me sales numbers for the kids' line by Wednesday?" |
| Redo hiking boot photos | UNASSIGNED | NO DATE | "We also need someone to redo the hiking boot photos." |
| Check that the return policy is on the order form | UNASSIGNED | NO DATE | "Someone should check whether the new return policy is reflected on the order form." |

**Open questions**
- Include the kids' line in the spring catalog? (To be decided next week.)

Look at the two UNASSIGNED rows. A generic summary would have quietly handed them to someone. Here they're visible, and **they're exactly the follow-ups that fall through the cracks.** Your follow-up email writes itself: "Two items didn't get an owner. Can I put you down for the photos, Dana?"

## Check the notes in two minutes

AI notes are a draft until a human who was in the meeting has checked them. A fast routine:

1. **Scan the decisions.** Were these really agreed, or just discussed? Decisions carry the most risk if they're wrong.
2. **Spot-check two quotes.** Search the transcript for them. If a quote doesn't exist word for word, re-run the prompt and treat the notes with suspicion.
3. **Resolve every UNASSIGNED.** Assign it, or delete it deliberately.
4. **Check names.** Transcription tools often mishear names and product terms. Fix them before you send.

Then send the notes within a few hours, while people still remember the meeting.

## Variations for different meetings

**Client call: what we promised**

```text
From this client call transcript, list every commitment WE made to the
client (with quotes), every request THEY made, and anything they seemed
unhappy about. Mark anything ambiguous as UNCLEAR.
```

**One-on-one: notes for both people**

```text
Summarize this 1:1 into: topics discussed (one line each), agreed next
steps with owners, and any feedback given in either direction. Neutral
tone. Don't characterize anyone's feelings beyond what they said.
```

**Long recurring meeting: what changed since last time**

```text
Here are last week's action items and this week's transcript. For each
previous action item, tell me whether it was reported done, in progress,
blocked or not mentioned, with a quote. Then list new action items in the
same table format.
```

That last one is especially useful for weekly team meetings, because it turns notes into a running accountability log. If you do it every week, see whether it's [a good task to automate](/guides/what-to-automate-with-ai).

## Privacy and consent

Meeting transcripts are full of sensitive material: names, opinions, plans, sometimes personal information. Before you use AI on them:

- **Get consent to record.** Tell participants when a meeting is recorded or transcribed. Recording laws vary by location, and many require everyone's consent. Follow your company's policy.
- **Use approved tools.** Paste transcripts only into AI tools your company has approved for internal data. If you're not sure, ask.
- **Remove what isn't needed.** For external tools, strip personal details, HR topics and confidential numbers, or replace them with placeholders.
- **Think before you share.** AI notes can capture offhand remarks that people wouldn't want in writing. Edit for what the group actually needs.

## Pitfalls to avoid

- **Trusting the summary over your memory.** If something in the notes doesn't match what you remember, check the transcript. Don't assume the AI is right.
- **Summarizing a bad transcript.** If the transcription quality is poor (cross-talk, heavy jargon), the notes will be too. Fix key names and terms first.
- **Over-long notes.** The goal is action, not a record of everything. If the notes are longer than one screen, tighten the prompt's word limit.
- **Skipping the follow-up.** The notes only matter if the UNASSIGNED items get owners.

## Keep going

Meeting notes are the first lesson in [AI for Meetings & Research: Summaries, Notes, Answers](/courses/ai-meetings-research), and it's free. The rest of the course covers summarizing long documents without losing what matters, getting sourced research answers you can verify, writing decision memos that argue back, and prepping for any meeting in 10 minutes. Every lesson is under 12 minutes and ends with a task done on your own work.
