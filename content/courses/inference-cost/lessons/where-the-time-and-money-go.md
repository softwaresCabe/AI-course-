Before you cache, route or self-host anything, find out which requests actually cost money and time. The fix is rarely where the team first guesses.

## The problem: a doubled bill and no idea why

Lumen Analytics added three LLM features in a quarter: a support assistant, a ticket classifier and a weekly report generator. The monthly bill doubled. The team's first instinct was to swap every route to a cheaper model. Nobody could say which feature drove the increase, so nobody could say whether the swap would help or quietly break the classifier.

## The cost formula

For one request:

```text
cost = input_tokens        × input_price
     + output_tokens       × output_price
     + cache_read_tokens   × cache_read_price
     + cache_write_tokens  × cache_write_price
```

Two facts shape everything else in this course:

- **Output tokens usually cost several times more than input tokens.** A verbose answer can cost more than a long prompt.
- **Prices change.** Keep them in one config object, copied from your provider's pricing page, and never hard-code them across the codebase.

## Log every call

Wrap your client calls once:

```typescript
const t0 = performance.now();
const res = await client.messages.create(params);
const ms = performance.now() - t0;
const u = res.usage;
log({
  route, taskId, model: res.model, ms,
  input: u.input_tokens,
  output: u.output_tokens,
  cacheRead: u.cache_read_input_tokens ?? 0,
  cacheWrite: u.cache_creation_input_tokens ?? 0,
  cost: priceOf(res.model, u),
});
```

- **`route`** names the feature ("ticket-classify"), so you can group by it.
- **`taskId`** ties several calls together (an agent loop, a retry) so you can measure cost per completed task.
- For streaming routes, also log **time to first token**: it's what users feel.
- Don't put raw user text in these logs. You don't need it for cost work, and it creates privacy risk.

## Find the hot spots

After a day of traffic, build one table per route:

| Route | Calls/day | Cost/day | Tokens p50 / p95 | Latency p50 / p95 |
|---|---|---|---|---|
| support-chat | 4,100 | highest | 7k / 48k | 3.1s / 9.4s |
| ticket-classify | 52,000 | medium | 600 / 900 | 0.6s / 1.2s |
| weekly-report | 300 | low | 20k / 26k | 40s / 70s |

Sort by cost. Then read the tails. Lumen's support chat had a p95 of 48k tokens against a p50 of 7k: long conversations resent their whole history every turn. That one finding pointed to caching and history trimming, not a model swap.

## Cost per task, not per call

A cheap call that fails isn't cheap. Count everything a task needed:

- An agent that takes eight small calls can cost more than two strong ones.
- A classifier that's wrong 10% of the time and triggers human review has a hidden cost.
- Retries and escalations belong in the total.

## Pitfalls

- **Optimizing before measuring.** You'll fix the wrong route.
- **Averages only.** p95 shows the runaway prompts and slow tails.
- **Prices scattered in code.** One config, one place to update.
- **Logging prompts in plain text.** Log counts, not content.

## Recap

- Cost is input, output and cache tokens, each at its own price; output is usually the expensive side.
- Log route, model, usage fields, latency and computed cost for every call.
- Group by route, read the p95 tails, and judge **cost per completed task**.

**Next:** you'll make prompt caching actually hit on your most expensive route.
