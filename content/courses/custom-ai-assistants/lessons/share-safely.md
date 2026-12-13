Sharing turns your assistant from a personal shortcut into a small product your team depends on. That's the goal, but it also means every gap, stale file and sensitive detail now reaches everyone who uses it. This lesson is the checklist to run before you hit share, and the habits that keep it trustworthy afterward.

## The problem: what travels with a shared assistant

When Marcus prepared to share the Fernhill Reply Assistant, he almost included a file called `escalation-contacts.md`. It had the direct phone numbers of two enterprise customers' IT managers, so agents could escalate faster. Useful, and a privacy incident waiting to happen. Anyone who could chat with the assistant could ask it, "Who are your escalation contacts?"

**Assume users can see everything inside the assistant:** its instructions and the contents of its knowledge files. People can ask it to repeat or summarize them, and some tools let users download files directly.

## The technique: three checks, one card, one owner

### Check 1: What's inside

- Reread the instructions and every file as a curious user would.
- Remove anything not every intended user may see: customer data, salaries, credentials, API keys, unreleased plans, confidential deals.
- If the assistant connects to other apps, list each connection, **whose account it uses** and whether it can read or change data. Remove write access you don't need.

### Check 2: Who can reach it

Sharing options vary by tool and plan, but they generally range from:

1. Just you
2. Named people
3. Your team or whole organization (in a work account)
4. Anyone with the link
5. A public listing

**Pick the narrowest option that does the job.** Build in your company's workspace or business account, not a personal one, so the assistant follows your company's data settings and admin controls and doesn't vanish if you change roles. If you're unsure what's allowed, check your company's AI policy or ask IT before sharing.

### Check 3: Do users know how to use it?

People use tools the way they're introduced to them. A **launch card** is a short note pinned where your team will see it. It covers:

- What it's for, and what it's **not** for
- How to use it (what to paste in)
- **What to verify** before using the output
- **What never to paste** in
- Version, knowledge date, owner and where to report problems

### Ownership after launch

An assistant is a small product, so it needs a product owner:

- **Monthly review:** refresh knowledge files, read feedback, add new failures to the test set.
- **Rerun the test set** after every change, and log it.
- **A backup owner** for when you're away.
- **Retire it** when the process it supports changes or nobody uses it.

One more practical point: depending on the tool, you may not be able to see how teammates are using a shared assistant. Don't rely on that. Ask for feedback explicitly, in a channel or a short form.

## A worked example: Fernhill's launch

Marcus removed `escalation-contacts.md` and replaced it with a line in the instructions: "For enterprise escalations, flag [ESCALATE: enterprise] and the agent will use the internal escalation process." The contact details stayed in the support team's internal docs, outside the assistant.

He shared the assistant with the six-person support group in Fernhill's company workspace, not by link, and pinned this card in the team channel:

```text
LAUNCH CARD: Fernhill Reply Assistant (v2, Nov 5)
What it does: Drafts replies to customer tickets from our help center,
  billing policy, known-issues list and tone guide.
Use it for: how-to questions, known bugs, billing policy explanations.
Don't use it for: approving refunds or credits, security questionnaires,
  legal questions, anything you'd escalate.
How to use it: paste the customer's message and their plan if you know it.
Always check: line 1 flags, any [PLAN] placeholders, and the cited source
  for anything involving money or dates.
Never paste: card numbers, passwords, or customers' personal data beyond
  what the reply needs.
Knowledge last updated: Nov 3 (known-issues updated every Monday)
Owner: Marcus   Backup: Priya
Feedback: #reply-assistant (post the ticket ID and what went wrong)
```

In the first month, agents reported two new failure cases: questions about a new integration and tickets written in French. Both went into the test set before the v3 fix. That's the loop working.

## Pitfalls

- **"Instructions are hidden, so it's fine."** Don't rely on that. Treat everything inside as visible to users.
- **Link sharing by default.** Links get forwarded. Use named people or a team workspace.
- **Personal accounts.** Your company's data protections and admin controls may not apply, and the assistant leaves when you do.
- **No owner.** Unowned assistants drift out of date and quietly start giving wrong answers.

## Recap

- **Check what's inside:** nothing in the instructions or files that every user shouldn't see, and least-privilege connections.
- **Share narrowly** from a company account, and introduce the assistant with a **launch card**.
- **Own it:** monthly reviews, a test rerun after every change, a backup owner and retirement when it's done.
