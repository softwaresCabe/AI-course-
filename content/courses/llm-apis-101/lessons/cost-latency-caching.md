Cost and latency are the two numbers that decide whether an AI feature survives its first month in production. Both are driven by a few measurable quantities, and both respond to a few well-understood levers.

## The problem

Quillbox's help-center bot is a hit. Then two messages arrive the same week: finance asks why the API bill tripled, and support says users complain it's slow. Nobody can answer, because nobody logged tokens or timings.

**You can't optimize what you don't measure**, and LLM APIs hand you the measurements on every response.

## The technique: measure, forecast, then pull levers

### 1. The cost formula

```text
cost per request = input_tokens  × input_price
                 + output_tokens × output_price
                 (+ cache writes and cache reads, at their own rates)

cost per day     = average cost per request × requests per day
```

Prices are quoted per million tokens, differ by model, and change over time, so keep them in config and check your provider's pricing page. Output tokens typically cost several times more than input tokens.

**Worked example (hypothetical prices):** $3/M input, $15/M output, 2,000 input and 500 output tokens per request, 10,000 requests a day. Input: 20M tokens = $60. Output: 5M tokens = $75. **$135/day.** Notice that the 500 output tokens cost more than the 2,000 input tokens.

### 2. Measure every request

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ maxRetries: 3, timeout: 30_000 }); // timeout in ms
const model = process.env.MODEL ?? "claude-sonnet-5-5";
const HELP_CENTER = "...thousands of tokens of Quillbox help articles...";

export async function answer(question: string) {
  const response = await client.messages.create({
    model,
    max_tokens: 1024,
    system: [
      { type: "text", text: "You answer questions using only the Quillbox help center below." },
      { type: "text", text: HELP_CENTER, cache_control: { type: "ephemeral" } },
    ],
    messages: [{ role: "user", content: question }],
  });

  const u = response.usage;
  console.log({
    input: u.input_tokens,
    cache_write: u.cache_creation_input_tokens,
    cache_read: u.cache_read_input_tokens,
    output: u.output_tokens,
  });
  return response;
}
```

Log these with a request ID and the feature name. For latency, record **time to first token** (dominated by queueing and processing the prompt) and **total time** (dominated by output length) separately. To size a prompt before sending, use the token-counting endpoint:

```ts
const { input_tokens } = await client.messages.countTokens({
  model,
  messages: [{ role: "user", content: "How do I merge two tickets?" }],
});
```

The client options above also matter for reliability: the SDK retries transient failures such as rate limits, and the timeout stops a hung request from hanging your user.

### 3. Lever: prompt caching

When many requests share a long, identical prefix (system prompt, tool definitions, a reference document), **prompt caching** lets the provider reuse the processed prefix. In the code above, `cache_control` marks the end of the cacheable part. On the first call you'll see `cache_creation_input_tokens`; on later calls within the cache lifetime, `cache_read_input_tokens`. Cached reads are billed at a fraction of the normal input price and usually reduce time to first token; writes may cost a little more than normal input. Check your provider's docs for the exact rates, minimum cacheable length and cache lifetime.

The rule that makes or breaks caching: **stable content first, varying content last.** A timestamp, user name or request ID at the top of the system prompt changes the prefix every time, and your cache hit rate drops to zero. If `cache_read_input_tokens` stays at 0 across repeated requests, look for exactly that.

### 4. Lever: shorter outputs

Output tokens are generated one after another, so **output length drives total latency** and a large share of cost. Ask for what you need ("at most three sentences", "JSON only"), and set `max_tokens` as a safety net, not as your length control. Combine with streaming (lesson 2) so users see progress immediately.

### 5. Lever: route by difficulty

Not every request needs your largest model. Classification, short extraction and first-pass filtering often work well on a smaller, faster, cheaper model, such as a Haiku-class model rather than a Sonnet-class one. A common pattern: try the small model, validate the output, and escalate to the larger model only when validation fails or confidence is low. **Measure quality on real examples before switching.** Some models also expose a reasoning-effort setting; lower settings trade depth for speed on simple tasks.

### 6. Lever: batch what nobody waits for

Nightly tagging, backfills and evaluations don't need instant answers. Batch APIs accept many requests at once, return results asynchronously, and are offered at a discount. Results can arrive in any order, so match them by your own ID.

## Pitfalls

- **Optimizing before measuring.** You'll tune the wrong thing. Log usage on day one.
- **Volatile data in the cached prefix.** One timestamp at the top silently disables caching.
- **Downgrading models without an eval.** Cheaper and wrong is not cheaper once support tickets pile up.
- **Forgetting multi-turn growth.** Resent history makes long chats expensive; trim or summarize old turns.

## Recap

- Cost is input and output tokens times their prices; forecast it before launch.
- Log usage and both latency numbers on every request.
- Pull levers in order: caching, shorter outputs, routing to smaller models, batching, and verify quality after each.
