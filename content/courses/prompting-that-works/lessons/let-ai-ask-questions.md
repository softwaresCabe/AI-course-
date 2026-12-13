The five-part formula assumes you know what to include. For complex tasks, you often don't, and every gap you leave gets filled with a guess. The fix is to let the AI interview you first.

## The problem: gaps you didn't know were there

Marcus owns Copperleaf Catering. A tech company has asked for a proposal for its 200-person annual offsite, and Marcus asks AI to write it. He gives the headcount, the date and the client's name.

The draft looks polished, but it assumes a plated dinner (the client wanted food stations), invents a $95-per-head price, ignores dietary requirements and proposes a menu that needs a full kitchen at a venue that has none. Each guess was reasonable. Together they made the proposal unusable.

Marcus didn't forget those details out of carelessness. **He didn't know which ones the proposal needed** until he saw them missing.

## The technique: the interview prompt

Add this to the end of any complex request:

```text
Before you start, ask me up to 5 questions that would most improve the
result. Number them, ask them all at once, and wait for my answers
before writing anything.
```

Two details make it work:

1. **A cap** ("up to 5"). Without one you may get fifteen questions, half of them trivial. The cap forces the AI to prioritize.
2. **An explicit wait.** Otherwise some assistants ask questions and then write a draft anyway, defeating the point.

## A worked example

Marcus's prompt:

```text
I own a catering company. Write a proposal for a tech company's
200-person annual offsite dinner on September 18.

Before you start, ask me up to 5 questions that would most improve the
result. Number them, ask them all at once, and wait for my answers.
```

The AI asks:

1. What service style did the client request (plated, buffet, stations)?
2. What are the venue's kitchen facilities?
3. What's the budget per person, or the total budget?
4. Are there known dietary requirements or allergies?
5. What should the proposal emphasize to win the deal: price, experience, flexibility?

Marcus answers in fragments:

```text
1. Stations. 2. No kitchen, warming equipment only. 3. ~$110/head incl.
staff. 4. ~30 vegetarian, 8 gluten-free, 2 nut allergies. 5. Reliability:
their last caterer ran out of food.
```

The resulting draft proposes stations designed for warming-only venues, prices within budget, labels allergens on every station and leads with a "we never run out" guarantee backed by a 10% overage policy. That's a proposal Marcus can actually send after a review.

## Short on time? Ask for assumptions instead

If you don't want a back-and-forth, use the one-round version:

```text
Before the draft, list the key assumptions you're making about the
audience, goal and scope in 3-5 bullets. Then write the draft.
```

You get output immediately, plus a visible list of guesses. Scan it, correct the wrong ones in a single follow-up ("Assumption 2 is wrong: no kitchen on site"), and you're done.

## When to use it

| Use the interview | Skip it |
|---|---|
| Proposals, plans, policies, job descriptions | Quick rewrites and summaries |
| Anything high-stakes or unfamiliar | Simple emails where you know the content |
| When you're unsure what "good" looks like | When answering would take longer than editing |

A good rule of thumb: **if you'd have a quick kickoff chat with a colleague before starting, have one with the AI.**

## Pitfalls

- **No cap.** Endless questions turn a shortcut into homework.
- **Over-answering.** Short answers work. "Not sure, use your judgment" is a valid answer and tells the AI where it has freedom.
- **Pasting sensitive details in your answers.** The same redaction rules apply to answers as to prompts.
- **Skipping review.** Better input reduces guesses but doesn't eliminate them. Check prices, dates and promises.

## Recap

- For complex tasks, ask the AI to ask you up to five questions and wait for your answers.
- Answer quickly; "you decide" is a valid answer.
- In a hurry, ask for an assumptions list, then correct it in one follow-up.

**Next:** you'll turn your best prompts into a reusable library, so you never write the same great prompt twice.
