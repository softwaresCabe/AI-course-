Time to build the real thing: an agent that reads Parcelpoint's orders and stock, decides what to do, and stops on its own.

## The problem: the loop is where agents break

One tool call is easy. **The hard parts live in the loop**: returning results, surviving errors, catching repeats, stopping on time.

## How tool use works in the Messages API

1. Send `tools` (name, description, JSON Schema) with your messages.
2. To act, the model returns `stop_reason: "tool_use"` plus `tool_use` blocks, each with an `id`, `name` and `input`.
3. Run each tool and send back **one user message** with a `tool_result` per call, matched by `tool_use_id`. Failures get `is_error: true`.
4. Repeat until `stop_reason` isn't `tool_use` (usually `end_turn`).

## Step 1: tools with schemas you can trust

Define each tool once in Zod. Generate the API's JSON Schema from it and validate the model's input before running anything.

```bash
npm install @anthropic-ai/sdk zod
npm install -D tsx
```

```ts
// tools.ts
import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

// Demo data; use your database in production
type Order = { sku: string; qty: number; short: number; status: string; note?: string };
const orders: Record<string, Order> = {
  "PP-1042": { sku: "MUG-BLU-12", qty: 6, short: 2, status: "short_picked" },
};
const stock: Record<string, Record<string, number>> = { "MUG-BLU-12": { A3: 2, B7: 14 } };

type ToolDef<S extends z.ZodObject> = {
  description: string;
  schema: S;
  writes: boolean; // true = changes the world
  run: (input: z.infer<S>) => Promise<unknown>;
};
const tool = <S extends z.ZodObject>(t: ToolDef<S>) => t;

export const registry = {
  find_order: tool({
    description: "Look up a Parcelpoint order by id (format PP-1234). Returns SKU, quantity, units short, status.",
    schema: z.object({ order_id: z.string().regex(/^PP-\d{4}$/) }),
    writes: false,
    run: async ({ order_id }) => orders[order_id] ?? { error: `No order ${order_id}` },
  }),
  check_stock: tool({
    description: "Return on-hand units per bin for a SKU.",
    schema: z.object({ sku: z.string() }),
    writes: false,
    run: async ({ sku }) => stock[sku] ?? {},
  }),
  reserve_stock: tool({
    description: "Reserve units of a SKU from one bin for an order. Changes inventory.",
    schema: z.object({ order_id: z.string(), sku: z.string(), bin: z.string(), qty: z.number().int().min(1).max(50) }),
    writes: true,
    run: async ({ order_id, sku, bin, qty }) => {
      const order = orders[order_id];
      if (order?.sku !== sku) throw new Error(`Order ${order_id} doesn't need ${sku}`);
      if (qty > order.short) throw new Error(`Order is only short ${order.short} units`); // business rule in code
      const onHand = stock[sku]?.[bin] ?? 0;
      if (onHand < qty) throw new Error(`Bin ${bin} has only ${onHand} units`);
      stock[sku][bin] = onHand - qty;
      order.short -= qty;
      return { ok: true, remaining: stock[sku][bin] };
    },
  }),
};
export type ToolName = keyof typeof registry;

export const anthropicTools: Anthropic.Tool[] = Object.entries(registry).map(([name, t]) => ({
  name,
  description: t.description,
  input_schema: z.toJSONSchema(t.schema) as Anthropic.Tool.InputSchema,
}));

export async function execute(name: string, input: unknown): Promise<unknown> {
  const t = registry[name as ToolName];
  if (!t) throw new Error(`Unknown tool: ${name}`);
  const args = t.schema.parse(input); // never trust model-generated arguments
  return (t.run as (a: typeof args) => Promise<unknown>)(args);
}
```

## Step 2: the loop, with budgets

```ts
// agent.ts
import Anthropic from "@anthropic-ai/sdk";
import { anthropicTools, execute } from "./tools.js";

const client = new Anthropic();
const MAX_STEPS = 10;
const SYSTEM = `You are Parcelpoint's fulfillment agent. Resolve the ticket using the tools.
Check facts with tools before acting. Finish with a one-paragraph summary.
If you can't resolve it safely, say what a human should do.`;

export async function runAgent(ticket: string): Promise<string> {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: ticket }];
  const seen = new Map<string, number>(); // loop detection

  for (let step = 1; step <= MAX_STEPS; step++) {
    const res = await client.messages.create({
      model: process.env.MODEL ?? "claude-sonnet-5-5",
      max_tokens: 4096, system: SYSTEM, tools: anthropicTools, messages,
    });
    messages.push({ role: "assistant", content: res.content });
    if (res.stop_reason !== "tool_use") {
      return res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    }

    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const call of res.content) {
      if (call.type !== "tool_use") continue;
      const key = `${call.name}:${JSON.stringify(call.input)}`;
      seen.set(key, (seen.get(key) ?? 0) + 1);
      console.log(`[step ${step}] ${key}`);
      try {
        if (seen.get(key)! > 2) throw new Error("Repeated identical call. Try something else or stop.");
        const output = await execute(call.name, call.input);
        results.push({ type: "tool_result", tool_use_id: call.id, content: JSON.stringify(output) });
      } catch (err) {
        results.push({ type: "tool_result", tool_use_id: call.id, content: String(err), is_error: true });
      }
    }
    messages.push({ role: "user", content: results }); // all results in ONE message
  }
  return "Stopped: step budget used up. Escalating to a human.";
}

console.log(await runAgent("Order PP-1042 was short-picked by 2 units. Fix it."));
```

Run it with `npx tsx agent.ts`. Expect `find_order`, `check_stock`, then `reserve_stock` from bin B7, then a summary. Paths vary between runs, so later lessons add guardrails and tests. (The SDK's beta tool runner can write this loop for you; the manual loop gives you control for approvals.)

## Pitfalls

- **Splitting tool results across messages.** One user message per turn.
- **Throwing on tool errors.** Return them with `is_error: true` so the model can recover.
- **Trusting `input`.** The schema guides the model; your code enforces it.

## Recap

- Call, run tools, return results, repeat until the stop reason isn't `tool_use`.
- Validate inputs, enforce business rules in handlers, return errors as observations.
- Cap steps and detect repeats; mark which tools write.

**Next:** you'll package these tools as an MCP server any agent can use.
