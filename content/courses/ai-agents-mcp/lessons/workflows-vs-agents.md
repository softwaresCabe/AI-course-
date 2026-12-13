The most reliable agent is often the one you didn't build. Many "agent" projects are really fixed sequences that a plain workflow handles faster, cheaper and more predictably. This lesson gives you a way to decide, and you'll build a routing workflow in TypeScript.

## The problem: autonomy you didn't need

Parcelpoint's support inbox gets four kinds of email: where's my order, damaged item, address change, and everything else. An engineer proposes a fully autonomous agent with ten tools. It works in the demo, then takes eight steps to answer "where's my order?", costs more than it should, and occasionally invents a fifth category of action. The steps for each email type were known all along.

## Workflows versus agents

- A **workflow** runs LLM calls through **paths your code defines**. The model fills in steps; your code picks the path.
- An **agent** lets **the model decide** the path, step by step.

Climb this ladder only as far as you need:

1. **One well-prompted call** (with retrieval or examples).
2. **A workflow**: several calls glued together by code.
3. **An agent**: open-ended tasks where you can't predict the steps.

**Can you draw the flowchart before you see the input?** If yes, build a workflow.

## Five workflow patterns

| Pattern | How it works | Parcelpoint example |
|---|---|---|
| Prompt chaining | Fixed steps with checks between them | Extract order details, validate, then draft reply |
| Routing | Classify, then send to a specialized handler | Email type picks the reply policy |
| Parallelization | Independent subtasks at once, or several votes | Check stock in three warehouses at once |
| Orchestrator–workers | A lead model splits work dynamically | Audit 40 SKUs, delegate each to a worker |
| Evaluator–optimizer | One call drafts, another critiques, loop until it passes | Draft reply, check against tone and policy rubric |

Orchestrator–workers and evaluator–optimizer start to feel agentic, but the overall shape is still defined by your code.

## Worked example: a routing workflow

```bash
npm install @anthropic-ai/sdk zod
```

```ts
// route.ts
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

const client = new Anthropic();

const Route = z.object({
  category: z.enum(["where_is_my_order", "damaged_item", "address_change", "other"]),
  order_id: z.string().nullable(),
});

const HANDLERS: Record<z.infer<typeof Route>["category"], string> = {
  where_is_my_order: "Look up tracking and reply with the latest scan and ETA.",
  damaged_item: "Apologize, ask for one photo, and open a replacement request.",
  address_change: "Only allowed before the label prints. Check status first.",
  other: "Hand off to the human queue with a two-line summary.",
};

export async function triage(email: string) {
  // Step 1: classify with a fast model and a strict schema
  const routed = await client.messages.parse({
    model: process.env.FAST_MODEL ?? "claude-haiku-5-5",
    max_tokens: 1024,
    output_config: { format: zodOutputFormat(Route) },
    messages: [{ role: "user", content: `Classify this customer email for Parcelpoint support:\n\n${email}` }],
  });
  const route = routed.parsed_output;
  if (!route) throw new Error("Classification failed");

  // Step 2: your code picks the path; the model only writes the reply
  const reply = await client.messages.create({
    model: process.env.MODEL ?? "claude-sonnet-5-5",
    max_tokens: 2048,
    system: `You write Parcelpoint support replies. Policy for this case: ${HANDLERS[route.category]}`,
    messages: [{ role: "user", content: email }],
  });
  const text = reply.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  return { route, text };
}
```

Input: "Hi, my order PP-2210 arrived with a cracked mug." Expected route: `{ category: "damaged_item", order_id: "PP-2210" }`, then a reply asking for a photo. Every path is visible in code, testable on its own, and impossible for the model to wander off.

Structured output (`output_config.format`) is the key move: the classifier must return one of your four labels, so routing never depends on parsing prose.

## When an agent is worth it

Reach for an agent when all of these hold:

- The steps genuinely depend on what you find along the way.
- The outcome is valuable enough to justify extra cost and latency.
- Errors can be caught: tests, verifiable end states, or human review.
- You can give it a small, safe toolset.

Parcelpoint's "fix this inventory exception" tickets qualify: the next step depends on what the order and stock lookups return. The inbox triage doesn't.

## Pitfalls

- **Agent by default.** Start at the bottom of the ladder and climb only when a lower rung fails.
- **Prose routing.** Parsing "I think this is probably damage" breaks; use structured output.
- **Hidden multi-agent cost.** Multi-agent systems can use many times the tokens of a single chat. Use them only for valuable, parallelizable work.

## Recap

- Workflows: your code picks the path. Agents: the model picks the path.
- If you can draw the flowchart in advance, build a workflow.
- Routing with structured output is a simple, robust first workflow.

**Next:** you'll build a real tool-using agent loop for the tasks that need one.
