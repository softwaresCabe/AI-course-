Kettle & Co, an online coffee-gear shop, tweaked its AI reply drafter to sound warmer. Complaints about tone dropped. Two weeks later, finance noticed the bot had started promising refunds on opened grinders, which the policy doesn't allow. Nobody had a way to see that coming. This lesson gives you one.

## The problem: vibes don't scale

Testing an AI feature by trying five prompts and eyeballing the output feels productive. It isn't. Outputs vary run to run, a fix for one case silently breaks others, and "it seems better" can't settle an argument or block a bad deploy. In traditional software, tests define correct behavior. **In AI features, evals do.**

## Four kinds of evals

| Type | How it grades | Use it for | Cost |
|---|---|---|---|
| Code-based | Exact match, regex, schema checks, unit tests | Format, required facts, forbidden phrases | Cheap, reliable |
| LLM-as-judge | A model grades against a rubric | Open-ended qualities like "applies the policy correctly" | Moderate; must be calibrated |
| Human review | Experts label a sample | Ground truth, judge calibration | Slow, expensive |
| Online signals | Thumbs, edits, escalations, A/B tests | What real users experience | Free, but noisy and late |

Use code checks wherever you can, judges where you must, and humans to keep the judges honest.

## The eval-driven loop

1. **Look at real outputs** and write down what's wrong (next lesson).
2. **Turn each failure type into test cases** with a pass/fail check.
3. **Change one thing**: prompt, model, retrieval, tools.
4. **Run the whole suite** and compare against the last run on the same cases.
5. **Ship only if it's better without new breakage**, then repeat.

## A minimal eval runner

Store cases as JSONL, one object per line:

```json
{"id":"opened-grinder-30d","input":{"email":"I opened my grinder but hate it. Refund?","order":{"item":"Burr grinder","opened":true,"daysSinceDelivery":12}},"expect":{"mustInclude":["store credit"],"mustNotInclude":["full refund"],"maxWords":150}}
```

Then a runner that calls your feature and grades with code:

```ts
// run-evals.ts  (run with: npx tsx run-evals.ts)
import { readFileSync } from "node:fs";
import { draftReply } from "./app.js"; // the feature under test

type Case = {
  id: string;
  input: { email: string; order: Record<string, unknown> };
  expect: { mustInclude?: string[]; mustNotInclude?: string[]; maxWords?: number };
};

const cases: Case[] = readFileSync("evals/cases.jsonl", "utf8")
  .split("\n").filter(Boolean).map((line) => JSON.parse(line));

function grade(output: string, e: Case["expect"]): string[] {
  const failures: string[] = [];
  const lower = output.toLowerCase();
  for (const s of e.mustInclude ?? []) if (!lower.includes(s.toLowerCase())) failures.push(`missing "${s}"`);
  for (const s of e.mustNotInclude ?? []) if (lower.includes(s.toLowerCase())) failures.push(`contains "${s}"`);
  const words = output.split(/\s+/).filter(Boolean).length;
  if (e.maxWords && words > e.maxWords) failures.push(`${words} words > ${e.maxWords}`);
  return failures;
}

let passed = 0;
for (const c of cases) {
  const failures = grade(await draftReply(c.input), c.expect);
  if (failures.length === 0) passed++;
  else console.log(`FAIL ${c.id}: ${failures.join("; ")}`);
}
const p = passed / cases.length;
const margin = 1.96 * Math.sqrt((p * (1 - p)) / cases.length);
console.log(`pass rate ${(100 * p).toFixed(1)}% ± ${(100 * margin).toFixed(1)} pts (n=${cases.length})`);
```

String checks are crude, and that's fine for a start. You'll add an LLM judge for the nuanced cases in lesson 3.

## Worked example: reading the number honestly

Kettle & Co's suite has 100 cases. Prompt v6 passes 80. The margin is `1.96 × √(0.8 × 0.2 / 100) ≈ 0.078`, so the true pass rate is roughly 72–88%. Prompt v7 passes 82. That's **not** a clear win: two cases is inside the noise.

What to do instead:

- **Compare on the same cases** and list the flips: which cases v7 fixed and which it broke. Three fixed and one broken tells you more than "82 vs 80."
- **Run twice** if outputs vary, and treat cases that flip between runs as flaky until you fix them.
- **Grow the suite** where decisions are close. Halving the margin takes four times the cases.

## Pitfalls

- **Only testing happy paths.** Your worst failures live in edge cases and adversarial inputs.
- **1–10 scores.** Binary pass/fail per criterion is easier to grade consistently.
- **Celebrating small gains.** Check the margin before you announce anything.
- **Overfitting.** Keep a held-out set you don't tune against.

## Recap

- Evals are your spec for AI behavior; vibes can't block a bad deploy.
- Prefer code checks, add calibrated judges, use humans for ground truth.
- Read pass rates with their margin, and compare runs case by case.

**Next:** you'll build the eval set from real traffic, starting with error analysis.
