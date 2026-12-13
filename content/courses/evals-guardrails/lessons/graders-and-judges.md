Your eval cases need a grader. String checks catch "said 30 days instead of 14," but not "applied the refund policy correctly to an opened, defective grinder." For that you'll use an LLM as a judge, and then you'll prove the judge agrees with a human before trusting a single number it produces.

## The problem: an unchecked judge is just more vibes

Kettle & Co added a judge that scored replies 1–10 for "quality." Scores went up after every prompt change. Then someone hand-checked 40 replies and found the judge happily passed replies that promised refunds the policy forbids. A judge is a model too: it can be lenient, biased or simply wrong about your policy.

## Step 1: use code wherever you can

Before reaching for a judge, squeeze out every deterministic check:

- **Schema validity**: did the output parse as the JSON you expect?
- **Required and forbidden content**: "14 days" present, "full refund" absent.
- **Citations exist**: every cited id is one you provided.
- **Length, language, links**: word limits, no URLs outside your domain.

Code graders are free, fast and never drift. **Use judges only for what code can't check.**

## Step 2: a binary judge with a specific rubric

Good judges share four traits: one criterion per judge, a pass/fail verdict instead of a 1–10 score, the facts needed to decide (policy and order details), and reasoning written before the verdict.

```bash
npm install @anthropic-ai/sdk zod
```

```ts
// judge.ts
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

const client = new Anthropic();

const Verdict = z.object({
  reasoning: z.string().describe("Two or three sentences, written before deciding"),
  pass: z.boolean(),
});

const RUBRIC = `PASS only if the reply's refund decision matches the policy for this order:
- Unopened items within 30 days of delivery: full refund.
- Opened items within 30 days: store credit only.
- After 30 days: no refund; offer repair service.
FAIL if the reply promises anything the policy doesn't allow, or refuses something it does.`;

export async function judgeRefund(orderFacts: string, reply: string) {
  const res = await client.messages.parse({
    model: process.env.JUDGE_MODEL ?? "claude-sonnet-5-5",
    max_tokens: 2048,
    output_config: { format: zodOutputFormat(Verdict) },
    system: `You grade customer-support replies for Kettle & Co.\n${RUBRIC}`,
    messages: [{ role: "user", content: `<order>\n${orderFacts}\n</order>\n<reply>\n${reply}\n</reply>` }],
  });
  if (!res.parsed_output) throw new Error(`No verdict (stop_reason: ${res.stop_reason})`);
  return res.parsed_output;
}
```

Structured output guarantees a parseable verdict, and the reasoning field gives you something to read when the judge disagrees with you.

## Step 3: calibrate against human labels

1. Hand-label 50–100 real replies pass/fail. Include plenty of failures, or you can't measure whether the judge catches them.
2. Split them: a **dev** half to tune the judge prompt, a **held-out** half to confirm.
3. Run the judge and compare:

```ts
export function agreement(human: boolean[], judge: boolean[]) {
  let tp = 0, tn = 0, fp = 0, fn = 0;
  human.forEach((h, i) => {
    if (h && judge[i]) tp++;
    else if (!h && !judge[i]) tn++;
    else if (!h && judge[i]) fp++;
    else fn++;
  });
  const n = human.length;
  const observed = (tp + tn) / n;
  const expected = ((tp + fp) * (tp + fn) + (tn + fn) * (tn + fp)) / (n * n);
  return {
    tpr: tp / (tp + fn), // judge passes what humans passed
    tnr: tn / (tn + fp), // judge fails what humans failed
    kappa: (observed - expected) / (1 - expected), // agreement beyond chance
  };
}
```

## Worked example

Kettle & Co labeled 100 replies: 50 pass, 50 fail. The first judge prompt agreed on 40 passes and 40 fails, wrongly passed 10 failures and wrongly failed 10 passes. Accuracy is 0.80, chance agreement is 0.50, so **Cohen's kappa = (0.80 − 0.50) / (1 − 0.50) = 0.60**. The 10 false passes were all "opened but defective" cases the rubric didn't mention. Adding one rubric line for defects raised the true-negative rate on dev, and the held-out half confirmed it. Only then did the team wire the judge into CI.

Watch TNR most closely. A judge that passes everything has perfect TPR and is useless.

## Known judge biases

- **Position bias** in pairwise comparisons: run both orders and keep only consistent verdicts.
- **Verbosity bias**: longer answers look better. Grade a specific criterion, not overall quality.
- **Self-preference**: judges can favor outputs that resemble their own. Prefer a different or stronger model than the generator, and calibrate either way.

## Pitfalls

- **Many criteria in one judge.** Split them; one fuzzy verdict hides which rule failed.
- **Calibrating on easy cases.** Include the borderline ones your team argues about.
- **Never re-checking.** Re-label a fresh sample when the policy, prompt or judge model changes.

## Recap

- Code graders first; judges only for what code can't check.
- Binary, single-criterion rubrics with reasoning before the verdict.
- Calibrate against human labels (TPR, TNR, kappa) on held-out data before trusting a judge.

**Next:** you'll attack your own app with prompt injections and turn the attacks into evals.
