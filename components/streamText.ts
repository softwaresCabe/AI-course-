'use client';

/** POST JSON and stream the plain-text response into onChunk. Throws Error(message) on HTTP errors. */
export async function streamText(url: string, body: unknown, onChunk: (full: string) => void) {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.error || 'Something went wrong.') as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let full = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    full += dec.decode(value, { stream: true });
    onChunk(full);
  }
  full += dec.decode();
  if (!full.trim()) throw new Error('No reply arrived. Please try again.');
  return full;
}
