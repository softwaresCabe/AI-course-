One giant "write a report" prompt gives you something that looks finished and isn't. Three smaller prompts, with you checking in between, give you a report that's clear, accurate and yours.

## The problem: polished, padded and partly invented

Grace leads customer support at Kestrel Bikes, an online bike retailer. Her quarterly report for the leadership team is due Thursday. She pastes her notes into an AI tool and types "write a quarterly support report." The result is four pages of confident prose, with a customer satisfaction figure she never gave it and a "key insight" about chat support that Kestrel doesn't even offer.

**One prompt skipped all the thinking.** The fix is to work the way good writers do: outline, then draft, then polish.

## Step 1: outline, and approve it

Give the AI the goal, the audience and your raw notes. Ask for an outline only.

```text
I need a quarterly support report for our leadership team, who will use
it to decide whether to hire two more support agents.
Create an outline: section headings that state a takeaway, each with a
one-sentence key message. Don't write the report yet.

Notes:
- Tickets: 4,812 this quarter vs 4,080 last quarter
- Median first response: 2h 12m (was 3h 40m) after the new triage rota
- Top contact reasons: delivery delays 31%, sizing 22%, returns 18%
- E-bike launch in August drove a spike: 1,100 tickets that month
- Team: 6 agents, 1 on leave for 6 weeks
- Weekend backlog regularly over 200 tickets by Monday
```

The AI proposes five sections. Grace moves the hiring question to the top, since it's the decision leadership is making, and merges two sections that overlap. **Fixing an outline takes a minute; fixing a finished draft takes an hour.**

## Step 2: draft from your notes only

```text
Draft the report from the approved outline. Use only the facts and
numbers in my notes. If a section needs something I haven't given,
write [NEEDS DATA: what's missing] instead of estimating.
Keep it under 600 words.
```

The draft comes back with two placeholders: `[NEEDS DATA: customer satisfaction score]` and `[NEEDS DATA: cost of weekend overtime]`. Those are exactly the gaps that would have been filled with plausible inventions. Grace pulls the real figures from her helpdesk dashboard and payroll summary.

For long reports, draft one or two sections at a time so you can steer as you go.

## Step 3: polish and verify

Run the editing pass from Lesson 4 (structure, cut, clarity), then:

```text
Write a 3-sentence executive summary for the top of this report.
State the recommendation in the first sentence.
```

Write the summary **last**, so it summarizes what the report actually says.

Then do the step you never skip: **check every number against your source.** In Grace's draft, the AI wrote "tickets rose 22%." The real increase is (4,812 − 4,080) ÷ 4,080 ≈ 18%. The draft also described response time as "down by half," when 3h 40m to 2h 12m is a 40% drop. Both are easy to miss and embarrassing in front of leadership.

## Make it skimmable

- **Lead with the so-what.** "We recommend hiring two weekend agents" before any background.
- **Headings that state a takeaway.** "Response times fell 40% after the new rota," not "Response times."
- **Tables for numbers, bullets for actions**, with owners and dates.

Grace's final report is two pages, opens with the recommendation, and every number traces back to a source she can point to when leadership asks.

## Pitfalls

- **One-shot reports.** Skipping the outline means you review structure and accuracy at the same time, and miss both.
- **Letting gaps get filled.** Always require placeholders for missing data.
- **Trusting AI arithmetic.** Percentages and comparisons are classic error spots, even with correct inputs.
- **Confidential notes.** Internal figures may need an approved tool or redaction before you paste them.

## Recap

- Outline first, with a key message per section, and approve it before drafting.
- Draft from your notes only, with [NEEDS DATA] placeholders for gaps.
- Polish, write the summary last and verify every number against the source.
