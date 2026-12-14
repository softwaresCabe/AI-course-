Sending every request to your biggest model means paying top price for the easy ones. Routing fixes that, as long as you prove quality holds.

## The problem: one model for everything

Lumen's ticket classifier labels 50,000 short tickets a day into eight categories using the same large model as its support assistant. Most tickets are obvious ("refund please", "can't log in"). A few are genuinely ambiguous. The team pays large-model prices for all of them.

## Step 1: try the simple lever

Before building a router, test the same model more cheaply:

- **Lower reasoning effort** or thinking, where your provider offers it.
- **A tighter output**: ask for a single label, not an explanation.

One model keeps one prompt, one cache and one set of behaviors. If it holds quality on your eval at a much lower cost, you may not need routing at all.

## Step 2: pick a routing pattern

| Pattern | How it works | Good for |
|---|---|---|
| Rules | Route by feature, input length or customer tier | Clear, obvious splits; easy to debug |
| Classifier | A small model labels each request easy or hard | Mixed traffic with no simple rule |
| Cascade | Small model answers; escalate when a check fails | Tasks with checkable outputs |

Start with rules. Add a classifier or cascade only when rules can't separate the traffic.

## Step 3: a cascade with structured output

```typescript
type Label = { label: string; confidence: number };

async function classify(ticket: string) {
  const small = await callModel(process.env.SMALL_MODEL!, ticket);
  if (small.ok && small.value.confidence >= 0.8) {
    return { ...small.value, tier: "small" as const };
  }
  const large = await callModel(process.env.LARGE_MODEL!, ticket);
  return { ...large.value, tier: "large" as const };
}
```

- `callModel` asks for structured output (`{ label, confidence }`) and validates it against your label set. Invalid output escalates.
- Model-reported confidence is a rough signal. **Tune the threshold** on real data.
- **Log the tier.** Your cost now depends on the escalation rate.
- Caches are per model, so a cascade can lose some cache reuse. Include that in the comparison.

## Step 4: prove it with an eval

```text
Eval: 200 real tickets with correct labels (personal data removed)
Setups: current | same model, lower effort | cascade
Metrics: accuracy overall and per category, cost per task, p95 latency,
         escalation rate (cascade)
Ship rule: accuracy within 1 point on every major category
```

## Worked example

| Setup | Accuracy | Cost per 1k tickets | p95 latency | Escalation |
|---|---|---|---|---|
| Current (large) | 96.5% | baseline | 1.2s | n/a |
| Large, lower effort | 96.0% | about half | 0.8s | n/a |
| Cascade (threshold 0.8) | 95.8% | about a quarter | 0.9s | 12% |

The cascade was cheapest, but it dropped three points on the "billing dispute" category, where mistakes are expensive. Lumen shipped the cascade with a rule that sends any ticket mentioning a charge straight to the large model. Escalation rose to 18%, billing accuracy returned to baseline, and cost stayed well under half.

## Pitfalls

- **No eval.** Five hand-picked examples prove nothing.
- **Cost per call instead of per task.** High escalation means many requests pay twice.
- **Ignoring slices.** An overall average can hide a costly category.
- **Set and forget.** Monitor escalation rate and accuracy after launch; traffic drifts.

## Recap

- Try the same model at lower effort before building a router.
- Prefer rules, then classifiers or cascades for checkable tasks; log which tier answered.
- Decide with an eval: accuracy by slice, cost per task and escalation rate.

**Next:** you'll move offline work to batch jobs and make interactive paths feel fast.
