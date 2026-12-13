"It looks better" isn't a measurement. In this lesson you'll turn your golden questions into two numbers for retrieval and one for answers, then use them to decide whether hybrid search and reranking earned their place.

## The problem: you can't fix what you can't locate

When Voltway's bot gives a wrong answer, the bug could be in parsing, chunking, search, reranking or generation. Most RAG failures turn out to be **retrieval failures**: the right passage never reached the model. So evaluate the stages separately.

## Step 1: a golden set

Store one JSON object per line. Each case is a real question plus the document(s) that answer it:

```json
{"question": "What does E-217 mean?", "relevantDocIds": ["commuter3-manual"]}
{"question": "Is the battery covered if I ride in rain?", "relevantDocIds": ["warranty-policy"]}
{"question": "Can I fly with my e-bike battery?", "relevantDocIds": []}
```

Include questions the docs **can't** answer (empty list) to test abstention. Start with 30–50 cases and grow toward a couple hundred as real traffic arrives.

## Step 2: retrieval metrics

- **Recall@k** (as a hit rate): the share of questions where at least one relevant document appears in the top k.
- **MRR** (mean reciprocal rank): average of 1/rank of the first relevant hit, counting 0 for a miss. It rewards putting the right chunk near the top.

```ts
// evaluate.ts
import type { Hit } from "./search.js";

type GoldenCase = { question: string; relevantDocIds: string[] };

export async function scoreRetrieval(
  cases: GoldenCase[],
  retrieveFn: (q: string) => Promise<Hit[]>,
  k = 5,
) {
  const answerable = cases.filter((c) => c.relevantDocIds.length > 0);
  let hits = 0;
  let reciprocalRanks = 0;
  for (const c of answerable) {
    const top = (await retrieveFn(c.question)).slice(0, k);
    const rank = top.findIndex((h) => c.relevantDocIds.includes(h.doc_id)); // -1 = miss
    if (rank >= 0) {
      hits += 1;
      reciprocalRanks += 1 / (rank + 1);
    }
  }
  return { recallAtK: hits / answerable.length, mrr: reciprocalRanks / answerable.length };
}
```

## Step 3: answer faithfulness with an LLM judge

Faithfulness asks: is every claim in the answer supported by the retrieved sources? Code can't check that, so use a model as the judge, with structured output so you get a parseable verdict:

```bash
npm install @anthropic-ai/sdk zod
```

```ts
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

const client = new Anthropic();
const Verdict = z.object({ unsupported_claims: z.array(z.string()), faithful: z.boolean() });

export async function judgeFaithfulness(sources: string, answerText: string) {
  const res = await client.messages.parse({
    model: process.env.JUDGE_MODEL ?? "claude-haiku-5-5",
    max_tokens: 2048,
    output_config: { format: zodOutputFormat(Verdict) },
    messages: [{ role: "user", content: `<sources>\n${sources}\n</sources>\n<answer>\n${answerText}\n</answer>
List every factual claim in the answer that the sources do not support.
Set faithful to true only if that list is empty.` }],
  });
  if (!res.parsed_output) throw new Error(`no verdict (stop_reason: ${res.stop_reason})`);
  return res.parsed_output;
}
```

Asking for the unsupported claims before the verdict makes failures easy to read. Before trusting any judge, hand-check 30 or so of its verdicts; if it disagrees with you often, fix the judge prompt first.

## A worked example: did hybrid earn its keep?

Run the same golden set through each configuration and keep the results in a table:

```text
config                    Recall@5   MRR    faithful   abstained correctly
vector only               ___        ___    ___        ___
keyword only              ___        ___    ___        ___
hybrid (RRF)              ___        ___    ___        ___
hybrid + rerank           ___        ___    ___        ___
```

Voltway found hybrid search mostly helped questions with codes and part numbers, and reranking mainly raised MRR. Your numbers will differ; that's the point of measuring. With 50 questions, a difference of one or two cases is noise. Look for consistent gains and read the cases that changed.

## Debugging by stage

For each failing case, ask in order:

1. Is the answer in the corpus at all? If not, it's a content gap.
2. Did parsing and chunking keep it intact? Read the chunk.
3. Was it in the top 50 candidates? If not, fix search (hybrid, query rewriting).
4. Was it in the top 8 after reranking? If not, tune reranking or k.
5. Was it in the prompt, yet the answer was wrong? Now it's a prompt or model problem.

## Pitfalls

- **Only measuring the final answer.** You'll never know which stage broke.
- **Tuning on the whole golden set.** Keep a held-out slice you check only before shipping.
- **Trusting an uncalibrated judge.** Spot-check it against your own labels.

## Recap

- Score retrieval (Recall@k, MRR) separately from answers (faithfulness, abstention).
- Compare configurations on the same golden set and read the cases that changed.
- Debug stage by stage; most failures are retrieval failures.
