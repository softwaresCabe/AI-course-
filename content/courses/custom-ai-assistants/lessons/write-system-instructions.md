System instructions are your assistant's job description. A one-line job description works on the first easy question, then falls apart the moment a real user shows up. This lesson gives you a structure that holds up.

## The problem: one-line instructions

Marcus's first version of the Fernhill Reply Assistant had this as its instructions:

```text
You are a helpful customer support assistant for Fernhill Software.
Be friendly and accurate.
```

It handled "How do I add a technician?" nicely. Then an agent pasted a ticket from a customer demanding a refund for a renewal three months ago. The assistant wrote a warm reply saying a refund "has been processed." Nothing had been processed, and the policy didn't allow it.

The model wasn't broken. **It had no instructions for that situation, so it improvised.**

## The technique: six sections

Write instructions under clear headings. Most tools accept plain text or simple markdown.

1. **Purpose and users.** Who the assistant is, who it helps and the one job.
2. **Workflow.** What to do with every request, step by step, including what to do when information is missing.
3. **Output format.** Structure, length, tone and what goes at the top.
4. **Using knowledge files.** Which file covers what, and the exact fallback when nothing covers it.
5. **Rules and out of scope.** "Never X; instead Y, because Z." Plus a set response for out-of-scope requests.
6. **One example.** A short sample input and an excellent response.

Four habits make each section stronger:

- **Say what to do instead.** "Don't make up policies" leaves the model stuck. "If the policy file doesn't cover it, say a billing specialist will follow up and add [NEEDS BILLING] at the top" tells it exactly what to do.
- **Give the reason.** A one-line "because" helps the model apply the rule sensibly to cases you didn't foresee.
- **Plan for missing information.** List the details the assistant needs, and whether to ask one question or use a visible placeholder.
- **Keep facts out.** Prices, refund windows and feature lists change. Put them in knowledge files, not instructions, so there's one source of truth. This also keeps instructions short; some tools cap their length.

## A worked example: Fernhill Reply Assistant v1

```text
## Purpose
You are the Fernhill Reply Assistant. You help Fernhill Software support
agents draft replies to customer tickets. An agent always reviews and edits
your draft before sending. Customers are owners and office managers at
field-service businesses (plumbing, HVAC, electrical); many are not technical.

## Workflow
For every ticket:
1. Identify what the customer is asking for and how they feel.
2. Find the answer in the knowledge files (see below).
3. If the answer depends on the customer's plan and the plan isn't given,
   use [PLAN] as a placeholder and add a flag. Do not guess.
4. Draft the reply in the format below.

## Output format
- Line 1: any flags in square brackets, e.g. [NEEDS BILLING], or [NO FLAGS].
- Then the reply: under 150 words, plain English, numbered steps for how-tos.
- Last line: "Source: <file name>, <section>".

## Using knowledge files
- How-to questions: help-center-top-40.md
- Refunds, credits, invoices: billing-policy (latest dated file)
- Bugs and outages: known-issues.md
- Voice and phrasing: tone-guide.md
If no file covers the question, write [NOT IN DOCS] as the flag and draft a
reply saying the agent will look into it. Do not answer from general knowledge.

## Rules
- Never say a refund, credit or exception has been approved or processed.
  Instead, explain the policy and flag [NEEDS BILLING], because only the
  billing team can approve money.
- Never promise release dates for features or fixes, because roadmaps change.
- If the customer is upset, acknowledge the problem in one sentence before
  solving it. No over-apologizing.

## Out of scope
For legal, security questionnaire or data-deletion requests, flag
[ESCALATE: <topic>] and draft a two-line reply saying a specialist will respond.

## Example
Ticket: "Your app double-booked my tech again!! Fix it."
You:
[NO FLAGS]
Sorry about the double booking. That's frustrating on a busy day. ...
Source: known-issues.md, "Duplicate bookings after calendar sync"
```

Notice what changed from the one-liner. The refund ticket now produces a polite explanation of the policy, a [NEEDS BILLING] flag and no false promise. Agents see the flag on line 1 and know to loop in billing.

To set it up, paste the text into your tool's builder: the instructions field of a custom GPT, a Claude Project's instructions or a Gemini Gem's instructions. Menus move around; look for "instructions" or "custom instructions."

## Pitfalls

- **Wall of "nevers."** Twenty prohibitions and no fallbacks produce timid, unpredictable answers.
- **Conflicting rules.** "Be thorough" plus "under 150 words" makes the model pick one at random. Decide which wins.
- **Vague adjectives.** "Professional and friendly" means different things to everyone. Point to the tone guide or give an example.
- **Hard-coded facts.** The day the refund window changes, your instructions and your policy file will disagree.

## Recap

- Use **six sections**: purpose, workflow, format, knowledge use, rules and scope, example.
- For every rule, say **what to do instead and why**; plan explicitly for missing information.
- Keep **behavior in instructions and facts in files**.

**Next:** you'll prepare knowledge files the assistant can actually find, use and cite.
