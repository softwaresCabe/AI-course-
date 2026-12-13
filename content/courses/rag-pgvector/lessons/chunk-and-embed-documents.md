Retrieval can only return what you indexed, in the pieces you cut. Bad chunks are the most common hidden cause of bad RAG answers, so in this lesson you'll write a chunker you can reason about and embed its output.

## The problem: one document, many questions

Voltway's Commuter 3 manual is 40 pages. A customer asks about error E-217, which is three sentences on page 31. Embed the whole manual as one vector and that detail is diluted into an average of everything. Embed single sentences and you lose context: "Unplug the charger and wait 30 seconds" means nothing without the heading it sits under.

**Chunking** is choosing the unit of retrieval. Aim for passages that answer one kind of question on their own.

## The technique: structure-aware chunks with breadcrumbs

A strong baseline:

1. **Split on structure first**: headings, then paragraphs. Never cut mid-sentence.
2. **Pack paragraphs** up to a size limit (roughly 300–800 tokens; characters are a fine proxy to start).
3. **Overlap** a little, so an answer that straddles a boundary still appears whole somewhere.
4. **Prefix a breadcrumb** ("Commuter 3 Manual > Error codes") so every chunk carries its context.
5. **Keep metadata**: document id, section, tenant, date. You'll filter and cite with it later.

```ts
// chunk.ts
export type Doc = { id: string; title: string; markdown: string };
export type Chunk = { docId: string; ordinal: number; section: string; content: string };

export function chunkMarkdown(doc: Doc, maxChars = 1800): Chunk[] {
  const chunks: Chunk[] = [];
  // Split before every #, ## or ### heading so sections stay intact
  for (const section of doc.markdown.split(/^(?=#{1,3} )/m)) {
    const heading = section.match(/^#{1,3} (.+)/)?.[1]?.trim() ?? "Overview";
    const paragraphs = section.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    let current: string[] = [];
    const flush = () => {
      chunks.push({
        docId: doc.id,
        ordinal: chunks.length,
        section: heading,
        content: `${doc.title} > ${heading}\n\n${current.join("\n\n")}`,
      });
      current = current.slice(-1); // overlap: carry the last paragraph forward
    };
    for (const p of paragraphs) {
      if (current.length && current.join("\n\n").length + p.length > maxChars) flush();
      current.push(p);
    }
    if (current.length) flush();
  }
  return chunks;
}
```

## Embeddings: meaning as coordinates

An **embedding model** turns text into a vector of numbers so that texts with similar meaning land close together. Retrieval compares the question's vector with every chunk's vector and keeps the nearest.

```bash
npm install openai
```

```ts
// embed.ts
import OpenAI from "openai";

const openai = new OpenAI(); // reads OPENAI_API_KEY
export const EMBED_MODEL = "text-embedding-3-small"; // 1536 dimensions

export async function embed(texts: string[]): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += 100) {
    const res = await openai.embeddings.create({ model: EMBED_MODEL, input: texts.slice(i, i + 100) });
    out.push(...res.data.map((d) => d.embedding));
  }
  return out;
}
```

Any embedding provider works (Voyage AI, Cohere, open-source models). Pick one by testing on **your** golden questions, not just a public leaderboard, and note its dimension: your database column must match it.

## A worked example

Running `chunkMarkdown` on the error-codes section of the manual gives chunks like:

```text
Commuter 3 Manual > Error codes

E-217: Battery management system tripped. Unplug the charger,
wait 30 seconds, then hold the power button for 5 seconds.
```

Read 20 of your chunks by eye before embedding anything. If a chunk doesn't make sense to you without its neighbors, it won't make sense to the model either.

**Contextual chunking** goes one step further: ask an LLM to write a one-sentence summary situating each chunk in its document, and prepend it before embedding. Anthropic reported big drops in retrieval failures with this approach. It costs one LLM call per chunk at indexing time, so measure before you adopt it.

## Pitfalls

- **Mixing embedding models.** Queries and documents must use the same model. Switching models means re-embedding everything, so store the model name with each row.
- **Ignoring parsing.** PDFs with tables and columns often extract as soup. Check the raw text first.
- **Huge chunks.** They dilute the vector and waste prompt tokens.
- **No metadata.** Without `doc_id` and `section` you can't filter or cite.

## Recap

- Split on structure, pack paragraphs, overlap slightly and prefix a breadcrumb.
- Embeddings map meaning to vectors; queries and documents must share a model.
- Inspect chunks by eye before you index them.

**Next:** you'll store these vectors in Postgres and search them with SQL.
