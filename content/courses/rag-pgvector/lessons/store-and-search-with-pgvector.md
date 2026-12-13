You have chunks and vectors. Now you need somewhere to keep them and a fast way to find the nearest ones. If your app already runs Postgres, you don't need a new database: the pgvector extension adds a vector column type, distance operators and approximate-nearest-neighbor indexes.

## The problem: nearest neighbors at scale

Finding the closest vectors means comparing the question's vector with every chunk. That's fine for 5,000 chunks and painfully slow for 5 million. **Approximate nearest neighbor (ANN) indexes** trade a sliver of accuracy for big speedups. pgvector ships two: **HNSW** (a layered graph you search greedily, with great speed and recall but more memory) and IVFFlat (clusters, faster to build). Start with HNSW.

## Step 1: run Postgres with pgvector

```bash
docker run -d --name rag-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 pgvector/pgvector:pg17
export DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres
npm install pg
```

Managed Postgres services commonly offer pgvector too; check your provider's extension list.

## Step 2: create the schema

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
  id          bigserial PRIMARY KEY,
  tenant_id   text   NOT NULL,
  doc_id      text   NOT NULL,
  ordinal     int    NOT NULL,
  section     text,
  content     text   NOT NULL,
  embedding   vector(1536) NOT NULL,   -- must match your embedding model
  embed_model text   NOT NULL
);

CREATE INDEX chunks_embedding_hnsw ON chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX chunks_tenant_doc ON chunks (tenant_id, doc_id);
```

The operator class must match the operator you query with:

| Operator | Distance | Index ops |
|---|---|---|
| `<=>` | cosine distance | `vector_cosine_ops` |
| `<->` | Euclidean (L2) | `vector_l2_ops` |
| `<#>` | negative inner product | `vector_ip_ops` |

Cosine is the safe default for text embeddings.

## Step 3: insert and search from TypeScript

pgvector accepts a vector as text like `[0.1,0.2,...]`, so `JSON.stringify` plus a `::vector` cast is all you need. Wrap each document's re-index in a transaction so readers never see half a document.

```ts
// search.ts (excerpt)
import pg from "pg";
import { embed } from "./embed.js";

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
export const toVector = (v: number[]) => JSON.stringify(v);
export type Hit = { id: string; doc_id: string; section: string; content: string };

// Insert one chunk (inside your ingest loop)
// await pool.query(
//   `INSERT INTO chunks (tenant_id, doc_id, ordinal, section, content, embedding, embed_model)
//    VALUES ($1, $2, $3, $4, $5, $6::vector, $7)`,
//   [tenantId, c.docId, c.ordinal, c.section, c.content, toVector(vec), "text-embedding-3-small"]);

export async function vectorSearch(tenantId: string, question: string, k = 50): Promise<Hit[]> {
  const [q] = await embed([question]);
  const { rows } = await pool.query<Hit>(
    `SELECT id, doc_id, section, content
       FROM chunks
      WHERE tenant_id = $1
      ORDER BY embedding <=> $2::vector
      LIMIT $3`,
    [tenantId, toVector(q), k],
  );
  return rows;
}
```

`node-postgres` returns `bigserial` ids as strings, which is why `id` is typed `string`.

## Worked example: check the plan

Ask Postgres how it runs the query:

```sql
EXPLAIN SELECT id FROM chunks
 WHERE tenant_id = 'voltway'
 ORDER BY embedding <=> (SELECT embedding FROM chunks LIMIT 1)
 LIMIT 5;
```

You want to see `Index Scan using chunks_embedding_hnsw`. If you see a sequential scan on a large table, check that the operator matches the index's ops class and that the query has `ORDER BY ... LIMIT`.

## Filters, recall and tenant isolation

HNSW finds candidates first and applies your `WHERE` filter afterwards. With a selective filter (one small tenant among thousands) you can get **fewer rows than your LIMIT**. Fixes, in order of effort:

- Raise `SET hnsw.ef_search = 100;` (default 40) for a bigger candidate list.
- On pgvector 0.8 or later, `SET hnsw.iterative_scan = relaxed_order;` keeps scanning until enough rows pass the filter.
- For a few large tenants, use partial indexes or partitioning per tenant.

Treat the tenant filter as security, not a nicety. **Enforce isolation in the database**, with a `tenant_id` filter in every query and Postgres row-level security as a backstop:

```sql
ALTER TABLE chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON chunks
  USING (tenant_id = current_setting('app.tenant_id'));
```

Your app sets `app.tenant_id` per transaction and connects as a role that doesn't own the table (owners bypass RLS by default). Never rely on the prompt to keep tenants apart.

## Pitfalls

- **Dimension mismatch.** `vector(1536)` won't accept 1024-dimensional vectors. HNSW indexes on `vector` support up to 2,000 dimensions.
- **Wrong ops class.** Querying with `<->` against a cosine index skips the index.
- **Building the index row by row on a huge load.** Bulk-load first, then create the index.

## Recap

- pgvector adds a `vector` type, distance operators and HNSW indexes to Postgres.
- Match the operator to the ops class and confirm the plan with `EXPLAIN`.
- Filter by tenant in every query and back it with row-level security.

**Next:** you'll add keyword search and reranking so exact codes like E-217 never slip through.
