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
