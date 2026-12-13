A ten-second wait with a spinner feels broken; ten seconds of text appearing feels fast. Streaming doesn't make the model faster, it makes your product feel faster, and it takes about 40 lines end to end.

## The problem

Quillbox's help-center assistant returns good answers, but long ones take a while to generate. The current code awaits the full response, then renders it. Users click, wait, assume it's broken, and click again, doubling your bill.

**Users judge speed by the first word, not the last.** Streaming sends tokens as they're generated.

## The technique: SDK stream → route handler → React

### How streaming works

A streaming call returns server-sent events over a single HTTP response:

1. `message_start`: the message shell (ID, model, initial usage).
2. For each content block: `content_block_start`, many `content_block_delta` events (for text, `text_delta` with a small piece of text), then `content_block_stop`.
3. `message_delta`: the final `stop_reason` and output usage.
4. `message_stop`.

The SDK handles parsing. In a script, it's this simple:

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const stream = client.messages.stream({
  model: process.env.MODEL ?? "claude-sonnet-5-5",
  max_tokens: 4096,
  messages: [{ role: "user", content: "Write a friendly 120-word reply to a customer whose refund is delayed." }],
});

stream.on("text", (delta) => process.stdout.write(delta));
const final = await stream.finalMessage(); // resolves when the stream ends
console.log("\n\nstop_reason:", final.stop_reason, "| output tokens:", final.usage.output_tokens);
```

`finalMessage()` gives you the same object `create()` would have returned, so your logging and `stop_reason` handling don't change.

### Step 1: the server route (Next.js App Router)

The browser must never hold your API key, so the model call lives on the server. Save as `app/api/ask/route.ts`:

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: Request) {
  const { question } = (await req.json()) as { question: string };
  if (typeof question !== "string" || question.length > 4000) {
    return new Response("Bad request", { status: 400 });
  }

  const stream = client.messages.stream({
    model: process.env.MODEL ?? "claude-sonnet-5-5",
    max_tokens: 4096,
    system: "You are Quillbox's help-center assistant. Be concise.",
    messages: [{ role: "user", content: question }],
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
    cancel() {
      stream.abort(); // the browser went away: stop generating (and paying)
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
```

Two details matter. We forward **only text deltas**, so the client gets plain text. And `cancel()` aborts the upstream request when the user navigates away; without it, you keep paying for tokens nobody will read.

### Step 2: the client component

```tsx
"use client";
import { useState } from "react";

export default function AskBox() {
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(question: string) {
    setAnswer("");
    setBusy(true);
    try {
      const res = await fetch("/api/ask", { method: "POST", body: JSON.stringify({ question }) });
      if (!res.ok || !res.body) throw new Error(`Request failed: ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        setAnswer((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch {
      setAnswer((prev) => prev + "\n\n[Something went wrong. Please try again.]");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); ask(new FormData(e.currentTarget).get("q") as string); }}>
      <input name="q" placeholder="Ask the help center..." />
      <button disabled={busy}>Ask</button>
      <p style={{ whiteSpace: "pre-wrap" }}>{answer}</p>
    </form>
  );
}
```

`decode(value, { stream: true })` matters: a chunk boundary can split a multi-byte character such as an emoji, and stream mode holds the partial bytes until the next chunk arrives. The disabled button prevents the double-click double bill.

## Pitfalls

- **Calling the API from the browser.** Anything in client code is public, including keys in "public" env vars.
- **Forgetting to abort.** Abandoned streams keep generating until they finish.
- **Swallowing truncation.** If you need `stop_reason`, log it server-side from the final `message_delta` (or use `finalMessage()`); the plain-text stream doesn't carry it to the client.
- **Trusting client-supplied history.** If you accept a whole `messages` array from the browser, users can forge assistant turns. Store history server-side, or validate it strictly.

## Recap

- Streaming cuts perceived latency; total time and token cost stay about the same.
- Keep the call in a server route, forward text deltas, and abort when the client leaves.
- Decode chunks in stream mode and keep the UI responsive with busy and error states.

**Next:** you'll get schema-valid JSON out of the model and validate it with Zod.
