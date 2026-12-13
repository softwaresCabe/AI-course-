'use client';
import { Marked } from 'marked';

// Renders AI output as markdown with raw HTML escaped and links forced safe.
const md = new Marked({ gfm: true, breaks: true });
md.use({
  renderer: {
    html({ text }) {
      return text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    },
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      return /^(https?:|\/)/.test(href) ? `<a href="${href.replace(/"/g, '%22')}" target="_blank" rel="noopener nofollow">${text}</a>` : text;
    },
    image() {
      return '';
    },
  },
});

export function AiText({ text, className = '' }: { text: string; className?: string }) {
  return <div className={`prose-ss !text-sm ${className}`} dangerouslySetInnerHTML={{ __html: md.parse(text, { async: false }) as string }} />;
}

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
  return full;
}
