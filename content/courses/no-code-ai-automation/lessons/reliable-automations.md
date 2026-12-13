Building an automation takes an afternoon. Trusting it for a year takes a few extra habits. This lesson is the checklist that turns a working demo into something you can leave running unattended.

## The problem: automations fail quietly

Three weeks after Lumen's inbox workflow went live, Dana noticed the "Urgent" label hadn't been applied in days. The email connection had expired after a password change, and every run since had failed. No one was told. Two complaints sat unread.

Automations don't shout when they break. A connection expires, an AI step returns something odd, a loop burns through the monthly usage. **Reliability is something you design in**, not something you hope for.

## The technique: the five-part reliability checklist

### 1. Put humans where mistakes cost

You don't need a person on every step, only where a mistake reaches a customer, moves money or deletes data. Three patterns cover most cases:

- **Draft, don't send.** The workflow prepares; a human clicks send.
- **Approval step.** The workflow pauses until someone approves. Depending on your tool, that can be a built-in approval feature, a Slack message with approve and reject options, or a Status column in a sheet that a second workflow watches for "Approved."
- **Unsure routing.** When the AI returns "other," a null or low confidence, a person handles it instead of the workflow guessing.

### 2. Check the AI output

Right after every AI step, add a cheap check:

- Is the label one of the allowed values?
- Are required fields present?
- Is the number actually a number, in a sensible range?

If any check fails, route the run to a **fallback path**, such as a "Needs review" label or a row in a problems sheet. It catches the rare strange output ("Complaint!!" instead of `complaint`) before it falls through every branch.

### 3. Make failures loud

- Turn on **error notifications** and send them to a channel someone reads daily, not a personal inbox nobody checks.
- Use the tool's **retry or error-handling options** for steps that occasionally time out.
- Spend **15 minutes a week** on the run history: failed runs, plus a spot-check of 10 AI outputs against the originals. This is how you catch drift, like a new kind of email your categories don't cover.

### 4. Estimate and control costs

Automation tools charge by usage (tasks, operations, credits or executions, depending on the tool), and AI calls cost money too. Plans and prices change, so check your tool's current pricing page, then estimate:

```text
Monthly billable steps = runs per month × billable steps per run
```

Then cut it down:

- **Filter early.** Stop irrelevant runs before the AI step, not after.
- **Right-size the model.** A smaller, faster model is usually fine for classification; save larger models for drafting.
- **Kill loops.** A workflow that triggers itself can multiply usage overnight.
- **Set alerts** for usage or spending if your tool or AI provider offers them.

### 5. Write a one-page runbook

Who owns it, what it does, what it touches, how to pause it and what to check weekly. Include a **privacy line**: which data passes through the automation tool and the AI provider, and confirmation that this is allowed under your company's policy. Never put passwords or API keys in the runbook.

## A worked example: hardening Lumen's inbox workflow

| Checklist item | What Dana added |
|---|---|
| Humans | Replies saved as drafts; complaints also posted to Slack for a person |
| Output check | Filter after classifier: category not in list → "Needs triage" label |
| Failures | Error alerts to #ops-alerts; Monday 15-minute run-history review |
| Costs | Newsletter and own-domain filter moved before the AI step |
| Runbook | One page in the team wiki, with Dana as owner and Sam as backup |

The cost math: about 520 emails a month (120 a week × 52 ÷ 12). Each run used 5 billable steps, so roughly 2,600 a month. Moving the filter ahead of the AI step stopped about 30% of runs early, cutting it to roughly 1,820. Dana also switched the classifier to a smaller model and kept the larger one for drafts.

## Pitfalls

- **Reviewing everything forever.** Human review should shrink where results are consistently clean. Keep it permanently only where mistakes are costly.
- **Alerts nobody reads.** An error email to a shared inbox the workflow itself is sorting is not an alert system.
- **Single owner.** If only one person knows how it works, it dies when they go on vacation. Name a backup.
- **Trusting "it worked in testing."** Real inputs drift. The weekly spot-check is not optional.

## Recap

- Add **human checkpoints** only where mistakes cost, and **validate AI output** with a fallback path.
- Make failures **loud** with error alerts and a weekly 15-minute review.
- **Estimate usage** (runs × billable steps), filter early, and document it all in a one-page runbook.

**Next:** you'll learn what AI agents can really do at work today, and how to scope one safely.
