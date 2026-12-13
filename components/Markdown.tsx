import { Marked } from 'marked';

const marked = new Marked({ gfm: true, breaks: false });
marked.use({
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const id = text.replace(/<[^>]+>/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return `<h${depth} id="${id}">${text}</h${depth}>`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href);
      return `<a href="${href}"${title ? ` title="${title}"` : ''}${external ? ' target="_blank" rel="noopener nofollow"' : ''}>${text}</a>`;
    },
    // Authored content is trusted, but never let stray raw HTML through.
    html({ text }) {
      return text.replace(/</g, '&lt;');
    },
  },
});

export default function Markdown({ source, className = '' }: { source: string; className?: string }) {
  const html = marked.parse(source, { async: false }) as string;
  return <div className={`prose-ss ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
