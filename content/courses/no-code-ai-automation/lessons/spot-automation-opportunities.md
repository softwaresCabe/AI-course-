The best first automation is rarely the exciting one. It's the boring two-minute task you do forty times a week. This lesson gives you a quick audit to find it, and the math to prove it's worth building.

## The problem: automating the wrong thing

Dana runs operations at Lumen Coffee Roasters, a 20-person wholesale roaster. When she first tried an automation tool, she built a clever workflow that generated a monthly sales recap. It ran twelve times a year and saved her about three hours in total.

Meanwhile, she was still spending four hours *every week* reading the shared inbox and copying wholesale applications into a spreadsheet.

That's the classic mistake: **automating what's interesting instead of what's frequent**. A ten-minute audit fixes it.

## The technique: the 3-question audit

List every task you do at least weekly that involves moving, sorting, copying, summarizing or replying to information. Then score each one from 1 to 3 on three questions.

| Question | 3 points | 1 point |
|---|---|---|
| **Frequent:** does it happen often, the same way? | Daily, same steps each time | Monthly or less, different every time |
| **Clear:** can you say "when X arrives, do Y with it"? | Obvious trigger and a well-defined finished output | Starts vaguely, "done" is a judgment call |
| **Safe:** what does a mistake cost? | Cheap, internal, easy to catch | Reaches a customer, moves money or deletes data |

Add the scores:

- **7–9: automate now.**
- **5–6: automate with human review.** Let the workflow do the prep; a person approves.
- **3–4: leave it**, or just use a chat assistant when it comes up.

Then calculate what's at stake:

```text
Hours saved per year = times per week × minutes each × 52 ÷ 60
```

## Where AI fits (and where it doesn't)

Plain automation is excellent at moving structured data: a dropdown value into a CRM field, a new row into a Slack message. It's cheap and does the same thing every time.

You add an **AI step** only when a person would otherwise have to *read something messy and decide*: classify an email, pull a number out of a free-text answer, summarize meeting notes, draft a first reply. If you can write the logic as a simple if-then rule, skip the AI. It's slower, costs more and is less predictable.

## A worked example: Dana's audit

| Task | Per week | Min each | Frequent | Clear | Safe | Total |
|---|---|---|---|---|---|---|
| Sort the hello@ inbox and write first replies | 120 | 2 | 3 | 2 | 2 | 7 |
| Copy wholesale applications to the leads sheet, ping sales | 15 | 6 | 3 | 3 | 3 | 9 |
| Chase overdue invoices | 8 | 5 | 2 | 2 | 1 | 5 |
| Post the weekly roast schedule to Slack | 1 | 10 | 2 | 2 | 3 | 7 |
| Plan seasonal blends | 0.25 | 240 | 1 | 1 | 2 | 4 |

The wholesale applications win on score: 15 × 6 × 52 ÷ 60 = **78 hours a year**, with almost no risk. The inbox scores 7 and saves even more time (about 208 hours a year), but replies reach customers, so it's a strong *second* project with drafts instead of sends. The roast schedule scores 7 too, but it only saves about 9 hours a year, so the math puts it at the back of the queue. Invoice chasing scores 5: automate the reminder drafts, but keep a person deciding who gets chased. Seasonal blends stay human.

Dana writes her winner as one sentence:

> When a wholesale application arrives, extract the key details, score the fit, add a row to the leads sheet and alert sales in Slack, and the sales lead checks new rows each morning.

That sentence becomes the spec in the next lesson.

If you want a second opinion, paste your task list into ChatGPT, Claude or Gemini and ask it to score the tasks against the three questions. Remove client names and anything confidential first, and treat its scores as a starting point, not a verdict. You know which mistakes actually hurt.

## Pitfalls

- **Counting minutes, not frequency.** A 90-minute monthly task saves less than a 3-minute daily one.
- **Ignoring the cost of mistakes.** A workflow that emails customers on its own needs a much higher bar than one that labels email.
- **Using AI for structured data.** If the input is already a field, map it. Don't make a model re-read it.
- **Starting with the hardest task.** Your first workflow should be easy to build and easy to check, so you learn the tool on something low-risk.

## Recap

- Score recurring tasks 1–3 on **frequent, clear and safe**; 7+ means automate now.
- Multiply it out: **times per week × minutes × 52 ÷ 60** is the number that wins approval.
- Add an AI step only when someone would otherwise have to read messy text and decide.

**Next:** you'll turn your winning task into a workflow spec using the building blocks every automation tool shares.
