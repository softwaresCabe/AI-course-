import 'server-only';

/** Turn an Anthropic SDK stream into a plain-text streaming Response. */
export function textStreamResponse(
  stream: { [Symbol.asyncIterator](): AsyncIterator<unknown>; abort(): void; finalMessage(): Promise<{ usage?: { input_tokens?: number; output_tokens?: number } }> },
  onDone?: (usage: { input_tokens?: number; output_tokens?: number } | undefined) => void,
) {
  let cancelled = false;
  const enc = new TextEncoder();
  return new Response(
    new ReadableStream({
      async start(controller) {
        try {
          for await (const ev of stream as AsyncIterable<{ type: string; delta?: { type: string; text?: string } }>) {
            if (cancelled) return;
            if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta' && ev.delta.text) controller.enqueue(enc.encode(ev.delta.text));
          }
          const final = await stream.finalMessage().catch(() => undefined);
          await onDone?.(final?.usage);
        } catch (e) {
          if (cancelled) return;
          console.error('[ai stream]', e);
          controller.enqueue(enc.encode('\n\n_Sorry, the AI hit a snag. Please try again in a moment._'));
        }
        if (!cancelled) controller.close();
      },
      cancel() {
        cancelled = true;
        stream.abort();
      },
    }),
    { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } },
  );
}
