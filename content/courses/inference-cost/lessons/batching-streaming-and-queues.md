Some LLM work has a person waiting on it, and some doesn't. Treating them the same wastes money on one side and patience on the other.

## The problem: one path for everything

Lumen generates a summary of every customer call each night, using the same synchronous API path as its live chat. The nightly job pays full price, competes with live traffic for rate limits, and occasionally fails halfway when it hits them. Meanwhile, the live chat waits for complete answers before showing anything.

## Sort your routes

| Someone is waiting | Nobody is waiting |
|---|---|
| Chat replies | Nightly summaries and reports |
| Autocomplete, inline suggestions | Backfills (re-tagging old tickets) |
| A user asking a document a question | Eval runs, synthetic data |

Test: would anyone notice if the result arrived tomorrow morning?

## Batch the "nobody waiting" work

Many providers offer a batch API: you submit many requests as one job, results arrive later (often within hours), typically at around half the normal price.

```typescript
const batch = await client.messages.batches.create({
  requests: calls.map((c) => ({
    custom_id: c.id,
    params: {
      model: process.env.MODEL!,
      max_tokens: 800,
      system: [{ type: "text", text: SUMMARY_INSTRUCTIONS,
                 cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: c.transcript }],
    },
  })),
});
```

Then poll until processing has ended and read results:

```typescript
for await (const r of await client.messages.batches.results(batch.id)) {
  if (r.result.type === "succeeded") saveSummary(r.custom_id, r.result.message);
  else markForRetry(r.custom_id, r.result.type); // errored, canceled, expired
}
```

- Results arrive **in any order**. Key everything by `custom_id`.
- Handle failures **per item**; one bad request doesn't fail the batch.
- Shared instructions can still be cached, so savings can stack.

## Stream the "someone waiting" work

Streaming doesn't shorten total generation time, but users see the first words quickly and read while the rest arrives. Track two numbers separately:

- **Time to first token (TTFT):** perceived speed. Caching a long prefix often helps here too.
- **Total time:** shorten it with tighter outputs, a smaller model on that route, or less context.

## Queue the spikes

When a launch sends a thousand uploads in a minute, direct calls hit rate limits. Put a queue in front:

1. Enqueue jobs and show the user a progress state.
2. A worker pool pulls jobs with a fixed concurrency limit.
3. On rate-limit errors, back off and respect the `retry-after` header.
4. Rely on your SDK's built-in retries; don't stack aggressive retry loops on top.

## Worked result

Lumen moved call summaries to a nightly batch. Cost per summary roughly halved, the live chat stopped competing with it for rate limits, and failed items were retried the next morning instead of crashing the job. The chat route switched to streaming; its p95 time to first token dropped to under a second, and complaints about slowness stopped even though total time barely changed.

## Pitfalls

- **Matching batch results by position.** Order isn't guaranteed.
- **Batching user-facing work.** Hours of delay is fine for reports, not replies.
- **Measuring only total latency.** Users feel time to first token.
- **Retry storms.** Unbounded retries make rate limits worse.

## Recap

- Split routes into "someone waiting" and "nobody waiting".
- Batch offline work, keyed by `custom_id` with per-item error handling.
- Stream interactive work, track TTFT, and queue bursty jobs with backoff.

**Next:** you'll decide, with numbers, whether self-hosting an open model is worth it.
