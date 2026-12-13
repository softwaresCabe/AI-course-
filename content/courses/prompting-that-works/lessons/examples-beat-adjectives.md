"Punchy but professional" means something different to everyone who reads it, including the AI. An example means the same thing to everybody. This lesson shows you how to steer output by showing instead of describing.

## The problem: the adjective arms race

Tallyroo's product team writes release notes in a distinctive style: short, plain, a little dry, always ending with where to find the feature. When they ask AI for notes, they write:

```text
Write release notes for our new late-payment reminders feature.
Make them punchy, friendly, concise and on-brand.
```

They get three paragraphs with "game-changing" in the first line. So they add more adjectives ("not salesy," "casual but professional") and it gets *worse*, because each adjective pulls in a different direction.

## The technique: few-shot prompting

**Few-shot prompting** means including a few examples of what good looks like. (Zero-shot means instructions only.) The AI picks up the pattern (length, structure, rhythm, vocabulary) and applies it to new input.

Rules of thumb:

1. **Use 2–3 examples.** One gets cloned too literally; many more mostly add length.
2. **Make them differ.** Different topics, same style, so the AI learns the style rather than the subject.
3. **Label them** ("Example 1:", "Example 2:") and keep them separate from your new input.
4. **Say what to copy and what not to copy:** "Match the tone, length and structure. Don't reuse their topics or facts."

## Worked example 1: matching a style

```text
Write release notes for the new feature below. Match the tone, length
and structure of these examples. Don't reuse their topics or facts.

Example 1:
Recurring invoices are here. Set one up once and Tallyroo sends it on
schedule, every month, until you say stop. Find it under Invoices > New.

Example 2:
You can now bill in 14 currencies. Pick one per client and we'll handle
the formatting. Find it in Client settings.

New feature: Automatic late-payment reminders. Sends a polite email
3, 7 and 14 days after the due date. Users can edit the wording or turn
it off per client. Location: Invoice settings.
```

Output:

> Late invoices now chase themselves. Tallyroo sends a polite reminder 3, 7 and 14 days after the due date, in your words or ours. Turn it off for any client. Find it in Invoice settings.

No adjectives were needed. The examples carried the voice.

## Worked example 2: consistent sorting

Examples also make **classification** far more consistent, whether you're tagging support tickets, survey comments or leads.

```text
Classify each support ticket as BILLING, BUG, HOW-TO or FEATURE REQUEST.
Reply with one label per line, in the same order.

"I was charged twice this month" -> BILLING
"PDF export crashes in Safari" -> BUG
"Can I add my logo to invoices?" -> HOW-TO
"Please add Swiss franc support" -> FEATURE REQUEST
"The invoice total looks wrong when I add a discount" -> BUG

Tickets:
[PASTE TICKETS]
```

Notice the last example: it could look like a billing question, but it's a calculation error, so it's labeled BUG. **Including a tricky edge case** teaches the boundary between categories better than any definition. Spot-check a handful of labels before you trust the totals.

## Pitfalls

- **The clone problem.** With one example, expect copied phrases. Add a second, different example and the instruction "copy the style, not the wording."
- **Flawed examples.** Typos, wrong labels and off-brand phrases in your examples will be reproduced faithfully.
- **Topic bleed.** If every example is about invoices, invoices will creep into everything. Vary the subjects.
- **Private data.** Real customer emails make great examples, but strip names, contact details and anything confidential first.

## Recap

- Examples beat adjectives: they show tone, length and structure at once.
- Use 2–3 varied, labeled examples, and say what to copy and what not to.
- For sorting tasks, show one example per category plus a tricky edge case.

**Next:** you'll learn to fix weak output with targeted follow-ups, instead of typing "make it better" and hoping.
