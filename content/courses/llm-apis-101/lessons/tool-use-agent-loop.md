A model that can't see your data will confidently make it up. Tool use lets it ask your code for real data mid-answer, and the loop that makes it work fits in about 40 lines.

## The problem

A Quillbox store's customer writes: "Where is my order ORD-10482?" Without access to the orders database, the model can only guess, and it guesses fluently: "It should arrive Thursday!" That's worse than no answer.

**Tool use** turns the model from a guesser into a coordinator: it decides *what* to look up, your code does the looking, and the model answers from the result.

## The technique: the tool-use protocol

1. You send **tool definitions** (name, description, JSON schema for inputs) with the request.
2. If the model needs a tool, it stops with `stop_reason: "tool_use"` and returns one or more **`tool_use` blocks**, each with an `id`, a `name` and an `input` object.
3. **Your code executes the tool** and sends back a user message containing **`tool_result` blocks** with matching `tool_use_id`s.
4. The model continues: more tool calls, or a final text answer.

The model never runs anything. That's important for security: every action passes through code you control.

## A worked example: the full loop

```bash
npm install @anthropic-ai/sdk
```

```ts
// agent.ts — run with: npx tsx agent.ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const model = process.env.MODEL ?? "claude-sonnet-5-5";

const tools: Anthropic.Tool[] = [
  {
    name: "get_order",
    description:
      "Look up a customer's order by ID. Returns status, carrier and estimated delivery date. " +
      "Use it whenever the customer asks about a specific order. IDs look like ORD-12345.",
    input_schema: {
      type: "object",
      properties: { order_id: { type: "string", description: "Order ID, e.g. ORD-10482" } },
      required: ["order_id"],
    },
  },
];

const ORDERS: Record<string, { status: string; carrier: string; eta: string }> = {
  "ORD-10482": { status: "shipped", carrier: "UPS", eta: "2026-03-14" },
};

function runTool(name: string, input: unknown): string {
  if (name !== "get_order") throw new Error(`Unknown tool: ${name}`);
  const { order_id } = input as { order_id: string };
  const order = ORDERS[order_id];
  if (!order) throw new Error(`No order ${order_id}. Ask the customer to check the ID (format ORD-12345).`);
  return JSON.stringify(order);
}

const messages: Anthropic.MessageParam[] = [{ role: "user", content: "Where is my order ORD-10482?" }];

for (let step = 0; step < 8; step++) {
  const response = await client.messages.create({ model, max_tokens: 4096, tools, messages });
  messages.push({ role: "assistant", content: response.content });

  if (response.stop_reason !== "tool_use") {
    for (const block of response.content) if (block.type === "text") console.log(block.text);
    break;
  }

  const results: Anthropic.ToolResultBlockParam[] = [];
  for (const block of response.content) {
    if (block.type !== "tool_use") continue;
    try {
      results.push({ type: "tool_result", tool_use_id: block.id, content: runTool(block.name, block.input) });
    } catch (err) {
      results.push({ type: "tool_result", tool_use_id: block.id, content: String(err), is_error: true });
    }
  }
  messages.push({ role: "user", content: results });
}
```

**What happens:** request 1 returns `stop_reason: "tool_use"` with `get_order({ order_id: "ORD-10482" })`. Your code returns the JSON. Request 2 returns text like "Your order shipped with UPS and is estimated to arrive March 14."

Key details:

- **Append the assistant's full `content`** (including `tool_use` blocks) before the results. Each `tool_result` must answer a `tool_use` from the previous assistant turn.
- **Return all results in one user message.** Models can request several tools at once.
- **Errors are information.** `is_error: true` plus a hint lets the model recover ("Could you double-check the order number?") instead of crashing your loop.
- **Cap the steps.** Eight iterations bounds cost if the model gets stuck; show a graceful fallback when you hit the cap.

## Tool design is prompt design

- **Descriptions are prompts.** Say what the tool returns, when to use it, input formats and limits.
- **Few, sharp tools.** Overlapping tools confuse selection and cost tokens on every request, since definitions are sent each time.
- **Concise results.** Return the fields the model needs, not a 50 KB database row. Paginate searches.
- **Validate arguments server-side.** Arguments are generated from text a user may control. Check formats with Zod, check ownership (is this the customer's order?), and never interpolate them into SQL or shell commands.
- **Least privilege.** Start read-only. Anything that spends money, sends messages or deletes data should require explicit human approval before execution.

The SDK also offers a beta tool-runner helper that runs this loop for you. Writing it by hand once means you'll understand exactly what any helper or framework is doing.

## Pitfalls

- **Dropping the `tool_use` blocks from history.** The next request fails, because results reference IDs the model never "said".
- **Splitting results into multiple user messages.** Send them together.
- **Trusting the model to obey "don't refund".** A prompt is not a permission system. Enforce rules in tool code.
- **No step cap.** A confused model can loop until your budget runs out.

## Recap

- The model requests tools; your server executes them and returns `tool_result` blocks by ID.
- Append the assistant turn, return all results together, mark errors with `is_error`, and cap the loop.
- Write tool descriptions like prompts and enforce safety in code, not in the prompt.

**Next:** you'll measure and cut the cost and latency of everything you've built.
