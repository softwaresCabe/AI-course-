Vector search understands that "my bike won't power on" and "unit doesn't start" mean the same thing. It's much shakier on exact tokens like error code E-217, part number BRK-4410 or a model name. Hybrid search fixes that, and reranking puts the best passages on top.

## The problem: meaning isn't matching

Dense embeddings compress text into meaning, so near-identical codes ("E-217" vs "E-218") can land almost on top of each other. Keyword search, the classic BM25 family, does the opposite: it rewards rare exact terms and knows nothing about synonyms. You want both.

## Step 1: add Postgres full-text search

Postgres has built-in full-text search. A generated `tsvector` column stays in sync automatically, and a GIN index makes it fast:

```sql
ALTER TABLE chunks ADD COLUMN tsv tsvector
  GENERATED ALWAYS AS (to_tsvector('english', content)) STORED;
CREATE INDEX chunks_tsv_gin ON chunks USING gin (tsv);
```

One trap: `plainto_tsquery` and `websearch_to_tsquery` require **every** word to match. A real question like "What does error E-217 mean on my Commuter 3?" then matches almost nothing. For retrieval, OR the terms together and let the ranking reward chunks that match more of them:

```ts
export async function keywordSearch(tenantId: string, question: string, k = 50): Promise<Hit[]> {
  const { rows } = await pool.query<Hit>(
    `WITH q AS (
       SELECT replace(plainto_tsquery('english', $2)::text, ' & ', ' | ')::tsquery AS query
     )
     SELECT c.id, c.doc_id, c.section, c.content
       FROM chunks c, q
      WHERE c.tenant_id = $1 AND c.tsv @@ q.query
      ORDER BY ts_rank_cd(c.tsv, q.query) DESC
      LIMIT $3`,
    [tenantId, question, k],
  );
  return rows;
}
```

`ts_rank_cd` isn't true BM25, but it's a solid lexical signal. If you need real BM25 inside Postgres, look at extensions built for it.

## Step 2: fuse the two lists with RRF

The two searches produce scores on different scales, so don't add raw scores. **Reciprocal Rank Fusion** uses only ranks: each list contributes `1 / (k + rank)`, with k = 60 by convention.

```ts
export function rrf(lists: Hit[][], k = 60): Hit[] {
  const scores = new Map<string, { hit: Hit; score: number }>();
  for (const list of lists) {
    list.forEach((hit, i) => {
      const entry = scores.get(hit.id) ?? { hit, score: 0 };
      entry.score += 1 / (k + i + 1); // rank is i + 1
      scores.set(hit.id, entry);
    });
  }
  return [...scores.values()].sort((a, b) => b.score - a.score).map((e) => e.hit);
}
```

A chunk ranked 1st by keywords and 3rd by vectors scores 1/61 + 1/63 ≈ 0.0323. One ranked 1st by only one list scores about 0.0164. Agreement between the two searches wins.

## Step 3: rerank the shortlist

Embeddings score the question and each chunk separately (a **bi-encoder**). A **cross-encoder reranker** reads the question and a passage together, which is far more accurate and far too slow for a whole corpus. So retrieve wide and cheap, then rerank a shortlist:

```ts
export async function rerank(question: string, hits: Hit[], topK = 8): Promise<Hit[]> {
  const res = await fetch("https://api.voyageai.com/v1/rerank", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.VOYAGE_API_KEY}` },
    body: JSON.stringify({ model: process.env.RERANK_MODEL ?? "rerank-2.5", query: question,
      documents: hits.map((h) => h.content), top_k: topK }),
  });
  if (!res.ok) throw new Error(`rerank failed: ${res.status}`);
  const body = (await res.json()) as { data: { index: number; relevance_score: number }[] };
  return body.data.map((r) => hits[r.index]);
}

export async function retrieve(tenantId: string, question: string): Promise<Hit[]> {
  const [dense, lexical] = await Promise.all([
    vectorSearch(tenantId, question), keywordSearch(tenantId, question)]);
  return rerank(question, rrf([dense, lexical]).slice(0, 30), 8);
}
```

Voyage is one option; Cohere and open-source cross-encoders work the same way. Check your provider's docs for current model names.

## Worked example

For "What does E-217 mean?", Voltway's vector-only search ranked the E-218 (motor overheating) chunk first, because the two entries look nearly identical in meaning. Keyword search put the E-217 chunk first. After fusion and reranking, E-217 came out on top and E-218 dropped to fourth. That's the pattern to look for in your own logs.

## Pitfalls

- **Adding raw scores** from different searches. Fuse ranks instead.
- **Reranking too few candidates.** If the right chunk isn't in the shortlist, no reranker can save it.
- **Paying for complexity you didn't measure.** Each stage adds latency. Keep it only if your golden set improves.

## Recap

- Keyword search catches exact codes and names; vector search catches paraphrases.
- RRF fuses ranked lists without score calibration.
- Retrieve 30–100 candidates cheaply, rerank to the best 5–10.

**Next:** you'll turn the top chunks into a grounded answer with citations you can verify.
