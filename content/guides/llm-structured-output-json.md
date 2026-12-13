---
title: Reliable JSON from LLMs: Schemas, Tools and Zod
description: Get valid, typed JSON from LLM APIs every time: define a schema, constrain the model with a forced tool call, validate with zod and retry with the error.
course: llm-apis-101
keywords: [llm structured output, llm json output, zod llm validation, json schema llm, function calling typescript]
date: 2026-12-12
---
Sooner or later every LLM feature needs the model to return data, not prose: a category, a set of extracted fields, a list of actions. The naive approach, asking for JSON and calling `JSON.parse`, works in demos and fails in production at the worst possible moment. This guide shows a pattern that holds up: define a schema, constrain the model to it, validate every response anyway, and retry once with the validation error. The code is TypeScript with the official Anthropic SDK and zod, and the pattern carries over to other providers.

## Why "just ask for JSON" breaks

Ask a model to "respond in JSON" and most of the time you'll get JSON. The failures are the problem:

- a friendly preamble ("Sure! Here's the JSON:") or a markdown code fence around it
- a trailing comma or a truncated object when the response hits `max_tokens`
- a field with the wrong type (`"urgent": "yes"`) or a category you never defined
- a missing field, because the model decided it wasn't relevant

Each of these is rare. Across thousands of requests a day, rare means every day. And `JSON.parse` succeeding doesn't mean the *data* is right. A perfectly valid object with `category: "Billing Issue"` will still break code that expects `"billing"`.

## The pattern: schema → constrain → validate → retry

1. **Define the shape once** as a schema: enums for categories, explicit nullability, length limits.
2. **Constrain the model** to that shape, using either the provider's structured-output (JSON Schema) mode or a forced tool call whose input schema is your JSON Schema.
3. **Validate every response** in your code with zod. Constraints make bad output rare; validation makes it harmless.
4. **Retry once with the error.** Send the validation message back so the model knows exactly what to fix. If it fails again, log it and fall back.

## Step 1: Define the schema

Here's a support-ticket triage example for a fictional company, Lumen Analytics.

```bash
npm install @anthropic-ai/sdk zod
```

```ts
import { z } from 'zod';

export const Ticket = z.object({
  category: z.enum(['billing', 'bug', 'feature_request', 'other']),
  urgent: z.boolean(),
  summary: z.string().min(1).max(200),
  order_id: z.string().nullable(),
});
export type Ticket = z.infer<typeof Ticket>;
```

Design choices that make models more reliable:

- **Enums, not free text**, for anything your code branches on.
- **`nullable` rather than optional** for fields that may not apply. Requiring the key with an explicit `null` is clearer than a key that may or may not appear.
- **Length limits** on strings, so a summary can't turn into an essay.
- **Flat over nested** where possible. Deeply nested schemas are harder for models to fill correctly.

## Step 2: Constrain the model with a forced tool call

Tool use (also called function calling) lets you give the model a JSON Schema for a tool's input. Forcing the model to call that tool means its output arrives as a structured `input` object rather than as prose. Many providers also offer a dedicated structured-output mode; if yours does, it's a fine alternative. Steps 3 and 4 still apply.

```ts
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
const MODEL = process.env.MODEL ?? 'claude-sonnet-5-5';

const recordTicket: Anthropic.Tool = {
  name: 'record_ticket',
  description: 'Record the triage result for one customer support ticket.',
  input_schema: {
    type: 'object',
    properties: {
      category: { type: 'string', enum: ['billing', 'bug', 'feature_request', 'other'] },
      urgent: { type: 'boolean', description: 'True if the customer is blocked or losing money.' },
      summary: { type: 'string', description: 'One sentence, under 200 characters.' },
      order_id: { type: ['string', 'null'], description: 'Order ID if mentioned, otherwise null.' },
    },
    required: ['category', 'urgent', 'summary', 'order_id'],
  },
};
```

The `description` fields aren't decoration. **They're instructions the model reads**, and they're the best place to define what "urgent" means for your business.

Keeping the zod schema and the JSON Schema in sync by hand is fine for small schemas. For larger ones, recent zod versions can generate JSON Schema from a zod schema (check the docs for your version), so you have a single source of truth.

## Steps 3 and 4: Validate, and retry with the error

```ts
import { Ticket } from './ticket-schema';

export async function triage(ticketText: string): Promise<Ticket | null> {
  const messages: Anthropic.MessageParam[] = [
    { role: 'user', content: `Triage this support ticket:\n\n${ticketText}` },
  ];

  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await client.messages.create({
      model: MODEL,
      max_tokens: 512,
      tools: [recordTicket],
      tool_choice: { type: 'tool', name: 'record_ticket' },
      messages,
    });

    const call = res.content.find((b): b is Anthropic.ToolUseBlock => b.type === 'tool_use');
    if (!call) return null;

    const parsed = Ticket.safeParse(call.input);
    if (parsed.success) return parsed.data;

    // Send the validation error back as the tool result and ask again.
    messages.push({ role: 'assistant', content: res.content });
    messages.push({
      role: 'user',
      content: [{
        type: 'tool_result',
        tool_use_id: call.id,
        is_error: true,
        content: `Invalid input: ${parsed.error.message}. Call record_ticket again with corrected values.`,
      }],
    });
  }

  console.warn('triage: validation failed twice', { ticketText: ticketText.slice(0, 80) });
  return null; // caller falls back, e.g. route to a human queue
}
```

Try it:

```ts
const t = await triage('I was charged twice for order A-1042 and need a refund today.');
console.log(t);
// Something like:
// { category: 'billing', urgent: true,
//   summary: 'Customer was double-charged for order A-1042 and wants a refund.',
//   order_id: 'A-1042' }
```

A few details worth noticing:

- **`safeParse` never throws.** You get either typed data or a readable error, and both paths are handled.
- **The retry sends the error as a `tool_result` with `is_error: true`.** The API expects a tool result after a tool call, and the error message tells the model exactly which field to fix.
- **Two attempts, then fall back.** Endless retries hide problems and burn money. A `null` that routes to a human queue is a perfectly good outcome.
- **Log failures with enough context to debug,** but without logging full customer messages if they contain personal data.

## Validate meaning, not just shape

A schema guarantees structure. It can't guarantee truth. After `safeParse` succeeds, add business checks where they matter:

- Does `order_id` actually exist in your database, and does it belong to this customer?
- Is the `summary` grounded in the ticket, or did the model add details?
- Should an `urgent` billing ticket really skip the queue, or should a human confirm it first?

Use zod refinements for simple rules and plain code for anything that needs a database lookup.

## Measure it

Structured output is a perfect target for a small eval. Collect 30–50 real (anonymized) inputs, especially messy ones, and track:

- **parse success rate** on the first attempt and after a retry
- **field accuracy** against labels you wrote yourself (did it pick the right category?)
- **the null-handling cases:** tickets with no order ID should return `null`, not an invented ID

Run it whenever you change the prompt, schema or model. A drop from 98% to 91% first-attempt success is invisible in manual testing and obvious in an eval.

## Common mistakes

- **Parsing prose with regex.** It works until the model phrases things differently.
- **Optional fields everywhere.** Downstream code ends up full of `undefined` checks. Prefer required plus nullable.
- **No `max_tokens` headroom.** Truncated output fails validation. Give large schemas enough room.
- **Trusting the constraint alone.** Even with strict modes, validate. It costs microseconds and protects everything downstream.
- **Huge enums.** If a field has hundreds of possible values, consider retrieval or a lookup step instead of an enum the model has to choose from.

## Keep going

Structured output is lesson 3 of [LLM APIs: Prompts, Structured Output & Tool Use](/courses/llm-apis-101). The course starts with your first API call in TypeScript and Python (messages, system prompts, tokens), then covers streaming into a web UI, structured output with JSON Schema and zod, the agent loop in about 40 lines, and the cost, latency and caching basics that keep features affordable. Lesson 1 is free, and every lesson ends with code you run yourself.
