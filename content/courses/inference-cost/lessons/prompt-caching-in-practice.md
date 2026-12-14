Prompt caching can cut the cost of a long, repeated prefix dramatically, but only if the prefix is byte-for-byte identical. Most "caching doesn't work" stories are ordering mistakes.

## The problem: caching on, hit rate zero

Lumen's support assistant sends a 6,000-token system prompt on every turn. The team enabled caching and waited a week. `cache_read_input_tokens` stayed at zero. The first line of the system prompt was `Current time: 2026-03-04T10:15:22Z`. Every request had a different prefix, so nothing ever matched.

## How it works

Caching is a **prefix match**. The request is rendered in a fixed order: **tools, then system, then messages**. You mark where the reusable prefix ends. On later requests, if every byte up to that mark is identical and the entry hasn't expired, those tokens are served from cache at a much lower price.

## Order for caching

| Goes first (stable) | Goes last (volatile) |
|---|---|
| Tool definitions, always in the same order | Current date or time |
| Long instructions and policies | Request or user IDs |
| Reference documents | The user's new message |
| Earlier conversation turns | Anything random or per-request |

## Mark the breakpoint

```typescript
const res = await client.messages.create({
  model,
  max_tokens: 2048,
  system: [
    {
      type: "text",
      text: SUPPORT_INSTRUCTIONS, // frozen; no dates, no IDs
      cache_control: { type: "ephemeral" },
    },
  ],
  messages: [
    ...history,
    { role: "user", content: `Today is ${today}.\n\n${userMessage}` },
  ],
});
```

The date now sits after the breakpoint, inside the new user message. With the Anthropic API you can also set caching at the top level of the request to cache automatically, and you can use several breakpoints, for example one on the system prompt and one on the latest turn of a growing conversation.

## Verify from usage

```typescript
console.log({
  written: res.usage.cache_creation_input_tokens,
  read: res.usage.cache_read_input_tokens,
  uncached: res.usage.input_tokens,
});
```

Expected pattern: a write on the first request, reads on repeats within the cache lifetime. If reads stay at zero, look for:

- A timestamp, UUID or counter before the breakpoint.
- JSON serialized with unstable key order.
- A tool list that changes between requests (added, removed or reordered).
- A prefix shorter than the model's minimum cacheable length, which silently isn't cached.

## The economics

- **Reads** cost a small fraction of the normal input price.
- **Writes** cost somewhat more than normal input.
- Entries **expire** after a few minutes by default; longer lifetimes are available at a higher write price.

So caching pays when a long prefix is reused several times inside the window: chat sessions, agent loops, many questions about one document. Check your provider's current multipliers and minimums before estimating savings.

## Worked result

After moving the timestamp and freezing the tool order, Lumen's support route showed reads on roughly nine of ten turns. Input cost on that route fell sharply, and time to first token improved too, because cached prefixes don't need to be processed again.

## Pitfalls

- **Volatile data at the top.** The most common cause of zero hits.
- **Assuming instead of checking.** Read the usage fields.
- **Tiny prefixes.** Below the minimum length, nothing is cached.
- **Switching models mid-conversation.** Caches are per model.

## Recap

- Caching is a prefix match over tools, system, then messages.
- Put stable content first and mark the breakpoint; volatile content goes after it.
- Prove hits with `cache_read_input_tokens`, and know the read, write and expiry economics.

**Next:** you'll route easy requests to cheaper models without losing quality.
