At the end of a pilot, everyone has an opinion. Your job is to replace opinions with a clear answer. This lesson shows you what to measure, how to read it and how to report the decision.

## The problem: "people seem to like it"

Thirty days into an AI pilot at Corbel Manufacturing, the procurement team's feedback is warm: "It's handy," "saves me some time," "the drafts are decent." The CFO asks whether to buy licenses for all 60 buyers. Warm feedback isn't an answer. The baseline is.

## The technique: four layers of measurement

| Layer | Question | Example measure |
|---|---|---|
| **Adoption** | Are people using it? | % of eligible tasks where AI was used |
| **Efficiency** | Is it faster? | Time per task vs. baseline |
| **Quality** | Is it as good or better? | Error rate, rework, reviewer score, customer satisfaction |
| **Outcome** | Did the business result move? | Response time, throughput, revenue-linked metric |

Each layer depends on the one before. If adoption is low, efficiency numbers describe a handful of enthusiasts, not the team.

## Reading the pattern

- **High adoption, small gains** → the workflow needs work. Improve prompts, templates or where AI fits in the process.
- **Big gains, low adoption** → a training or friction problem. Make it easier: better onboarding, fewer clicks, shared prompts.
- **Quality dropped** → fix the review step before scaling. Scaling a quality problem makes it bigger.
- **Everything moved the right way** → scale, keeping the guardrails that made it work.

## A worked example

Corbel's pilot, with a threshold set before day one of time per task down 25%, quality no worse, and used on 60% of eligible tasks:

| Measure | Baseline | Day 30 |
|---|---|---|
| Adoption | n/a | 72% of eligible RFQ emails |
| Time per RFQ email | 18 min | 11 min (−39%) |
| Emails needing correction | 4% | 5% |
| Supplier response time | 3.1 days | 2.6 days |

Time and adoption cleared the bar. Corrections rose from 4% to 5%: small, but quality was part of the threshold. The team looked at the corrections and found most came from one template missing delivery terms. The decision: **fix the template, run two more weeks, then scale** if corrections return to baseline.

## Making the decision

Compare against the threshold you set in advance:

- **Scale:** you met it. Roll out with the same guardrails, training and an owner.
- **Fix and rerun:** you're close and know what's wrong. Run a short second round.
- **Stop:** there's no realistic path. Write down what you learned. A cheap, clear "no" is a good outcome.

## Report it on one page

```text
PILOT DECISION: AI-drafted RFQ emails (Procurement)
Result vs threshold: adoption 72% (target 60%) / time -39% (target -25%) /
  corrections 5% vs 4% baseline (target: no worse) / supplier response 3.1 -> 2.6 days
What we learned: one template caused most corrections; the skeptic in the
  group became the top user once prompts were shared; adoption lagged for
  complex multi-part RFQs.
Decision: fix the template, rerun 2 weeks, scale if corrections <= 4%.
Next step and cost: licenses for 60 buyers; 45-min training per team.
Re-measure: 6 weeks after scaling.
```

Leaders trust reports that show the miss alongside the wins.

## Keep measuring after you scale

Adoption often dips once the pilot energy fades, new hires join without training, or prompts go stale as tools change. Re-measure six to eight weeks after scaling, and keep a champion and the prompt library alive.

## Pitfalls

- **Reporting only efficiency.** Speed without quality and adoption is half a story.
- **Moving the threshold at the end.** Decide in advance and hold to it.
- **Hiding the misses.** They're what make the wins believable.

## Recap

- Measure **adoption, efficiency, quality and outcome** against the baseline.
- Let the pattern tell you whether to improve the workflow, fix training or fix review.
- Decide **scale, fix or stop**, report it on one page, and keep measuring.
