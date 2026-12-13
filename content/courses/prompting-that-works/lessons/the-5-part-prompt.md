When AI gives you a bland, generic answer, it's usually not the AI's fault. It's doing what a smart stranger would do with a vague request: guessing. This lesson replaces the guessing with a five-part formula you can write in about a minute.

## The problem: one line in, mush out

Jordan leads customer success at Tallyroo, an invoicing app for freelancers. Tallyroo is raising its Pro plan price, and Jordan asks an assistant:

```text
Write an email about our price change.
```

The draft opens with "We're excited to share some important updates!", invents a new price, never says when it takes effect, and apologizes three times. Jordan rewrites it from scratch and concludes AI "isn't good at customer emails."

The model was fine. **The brief was empty.** Everything the AI needed (the price, the date, who's affected, what they get) was in Jordan's head.

## The technique: five parts

| Part | What it answers | Example |
|---|---|---|
| **Role** | Whose expertise and perspective? | "You're a customer success lead at a SaaS company." |
| **Task** | What exactly should it produce? | "Write an email announcing a price change." |
| **Context** | Who's it for, why, and what are the facts? | Audience, goal, dates, numbers, names |
| **Format** | What shape should the output take? | "Subject line + email under 150 words" |
| **Constraints** | What are the limits and no-gos? | "No hype words. Don't over-apologize." |

**Context does most of the work.** Break it into three questions:

- **Audience:** who reads this, and what do they care about?
- **Goal:** what should happen after they read it?
- **Facts:** what specifics can't the AI possibly know?

A role without context is just a costume. "You are a world-class copywriter" changes very little if the AI still doesn't know what you're selling or to whom.

## A worked example

Jordan's rewrite:

```text
ROLE: You're a customer success lead at Tallyroo, an invoicing app for
freelancers and small agencies.

TASK: Write an email announcing a price change to Pro plan customers.

CONTEXT:
- Audience: freelancers who are price-sensitive and have used Tallyroo
  for 1+ years. Many chose us because we were cheaper than competitors.
- Goal: they understand the change, feel treated fairly, and stay.
- Facts: Pro goes from $12 to $15/month on March 1. Current customers
  keep $12 until June 1. Since the last price change we've added
  recurring invoices and multi-currency support. Questions go to
  support@tallyroo.example.

FORMAT: Subject line, then an email under 150 words, with the new price
and both dates in the first two sentences.

CONSTRAINTS: Plain, respectful tone. No hype words ("excited,"
"thrilled"). Apologize at most once. No discount offers.
```

The output now leads with the facts, explains the value in one sentence and closes with where to send questions. Jordan changes two words and sends it. One extra minute of briefing saved about twenty minutes of rewriting.

## How much formula do you need?

Match effort to stakes:

- **Quick, low-stakes** (a synonym, a one-line rewrite): just the task, maybe one constraint.
- **Everyday** (an internal update, a summary): task, context and format.
- **High-stakes** (customers, leadership, anything public): all five, with detailed context.

Order and labels don't matter to the AI. Writing ROLE, TASK and so on in capitals is for *you*: it's a checklist that makes a missing part obvious.

## Pitfalls

- **Adjective soup.** "Engaging, professional, compelling" tells the AI almost nothing. Replace adjectives with facts and examples (next lesson).
- **Hidden facts.** If a detail matters, write it down. The AI can't see your calendar, CRM or last week's meeting.
- **Format left to chance.** If you need a table, bullets or a word limit, say so, or you'll get whatever's typical.
- **Contradictory constraints.** "Be thorough" plus "under 50 words" forces a guess about which matters more.

## Recap

- Use role, task, context, format and constraints, and put most effort into context.
- Context means audience, goal and the facts the AI can't know.
- Scale the formula to the stakes: a quick ask needs a task; a customer email needs all five.

**Next:** you'll learn why examples beat adjectives, and how two or three of them can lock in the tone and structure you want.
