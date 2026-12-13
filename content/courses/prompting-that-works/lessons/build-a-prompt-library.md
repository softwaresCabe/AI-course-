A great prompt you can't find is worth about as much as a bad one. This lesson turns your best prompts into reusable templates, so the work you put into them pays off every week, for you and your team.

## The problem: reinventing the same prompt

Tallyroo's customer success team of five writes the same kinds of messages over and over: price-change notices, onboarding check-ins, apology emails after outages, weekly account summaries. Each person has their own prompts scattered across chat histories. Quality varies wildly, and when Jordan finds a prompt that works brilliantly, nobody else benefits.

**A prompt library** fixes this: a simple, shared collection of proven prompts, written as templates.

## Anatomy of an entry

Every entry has four parts:

1. **Name:** the job it does. "Customer change announcement," not "Prompt 7."
2. **Use when:** the situation that calls for it, in one line.
3. **Prompt:** the template, with [BRACKETED] variables for everything that changes.
4. **Notes:** tips, known issues, a sample output and the last-updated date.

## The technique: from prompt to template

Take a prompt that worked and ask, for each detail: *will this be different next time?* If yes, bracket it. If no, keep it.

Here's Jordan's price-change prompt from Lesson 1, turned into a template:

```text
NAME: Customer change announcement
USE WHEN: Announcing any change to pricing, plans or policies to
existing customers.

PROMPT:
ROLE: You're a customer success lead at Tallyroo, an invoicing app for
freelancers and small agencies.
TASK: Write an email announcing [CHANGE] to [CUSTOMER SEGMENT].
CONTEXT:
- What changes: [DETAILS], effective [DATE]
- Who's affected and how: [IMPACT]
- What they gain: [BENEFITS]
- Transition terms: [GRANDFATHERING / DEADLINES]
FORMAT: Subject line + email under [150] words. Put the change and the
date in the first two sentences.
CONSTRAINTS: Plain, respectful tone. No hype words. Apologize at most
once. Questions go to [SUPPORT CONTACT].

NOTES: If customers are price-sensitive, add one sentence on value
before the date details. Tested on the March Pro price change.
LAST UPDATED: [DATE]
```

The parts that are always true (the role, the tone rules, the "facts first" format) stay fixed. That's where your hard-won lessons live.

## Where to keep it

Wherever you'll actually open it:

- **A shared document or notes page.** Simple, searchable and easy to share. The best place to start.
- **Saved instructions in your AI tool.** Many assistants let you save custom instructions or set up projects with standing instructions. Handy for prompts you use daily, though features vary by tool and plan.
- **A text-expander app.** Type a short code like `;recap` and the full prompt appears.

Don't over-engineer it. **A plain doc you use beats a perfect system you never build.**

## Keep it alive

- **Start with five.** Pick the five tasks you or your team do most often.
- **Fold fixes back in.** When a follow-up improves the output, update the template. That's your v2 habit from Lesson 3.
- **Review monthly.** Merge duplicates, retire entries nobody uses and refresh the "last updated" date.
- **Name an owner** for a shared library, or it becomes a junk drawer.

After a month, Tallyroo's team library had eight entries. Jordan noticed that new team members were sending customer emails that sounded like the rest of the team from their first week, because they were starting from the same proven prompts.

## Pitfalls

- **Bracketing too little.** If you forget to bracket a date or a name, someone will send last quarter's details.
- **Bracketing too much.** A template that's all variables has lost the knowledge that made it good.
- **Storing secrets.** Never put passwords, client account details or confidential data in a template, especially a shared one.
- **Set and forget.** Tools and teams change. Templates that aren't reviewed slowly go stale.

## Recap

- Each entry needs a name, a use-when line, a bracketed prompt and notes.
- Bracket what changes; keep what's always true, because that's where your expertise lives.
- Start with five entries, fold in fixes and review monthly with a named owner.
