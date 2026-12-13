---
title: What Is RAG? A Practical Guide with Postgres
description: RAG explained for engineers: how retrieval-augmented generation works, when not to use it, a minimal pgvector setup in SQL, grounded prompts and evaluation.
course: rag-pgvector
keywords: [what is rag, retrieval augmented generation, rag tutorial, pgvector, rag with postgres]
date: 2026-12-12
---
Retrieval-augmented generation (RAG) is the pattern behind most "chat with your docs" features: before the model answers, your code looks up relevant passages from your own data and puts them in the prompt. It's simple to demo and surprisingly easy to get subtly wrong in production. This guide explains how RAG works, when it's the wrong tool, and a minimal implementation on Postgres with pgvector that you can extend.

## The problem RAG solves

A language model only knows what was in its training data, plus whatever you put in the prompt. It doesn't know your company's support docs, last week's policy change, or the contents of a customer's account. You could paste everything into the prompt, but most real knowledge bases are far bigger than any context window, and stuffing in irrelevant text costs money and can hurt answer quality.

**RAG's answer is: find the few passages that matter for this question, and give the model only those.** The model then answers from the supplied text instead of from memory, and can cite where each claim came from.

## How RAG works, in two phases

**Ingestion** (ahead of time, and whenever documents change):

1. **Load** your documents: help-center articles, PDFs, tickets, wiki pages.
2. **Chunk** them into passages, typically a few hundred tokens each, split along natural boundaries like headings and paragraphs.
3. **Embed** each chunk with an embedding model, which turns text into a vector (a list of numbers) such that passages with similar meaning have nearby vectors.
4. **Store** the chunk text, its vector and metadata (source, title, URL, updated date, access permissions).

**Query time** (for every question):

1. **Embed the question** with the same embedding model.
2. **Retrieve** the most similar chunks (and, ideally, keyword matches too; more on that below).
3. **Generate:** send the question plus the retrieved chunks to the LLM, with instructions to answer only from them and cite sources.

That's the whole pattern. The difficulty is in the details: chunking, retrieval quality, permissions, and knowing when it's failing.

## When not to use RAG

RAG adds moving parts. Skip it when:

- **The knowledge fits in the prompt.** If your entire reference material is a few pages, just include it, ideally with prompt caching so the repeated prefix is cheaper.
- **You need structured lookups.** "What's the status of order 4417?" is a database query, not a similarity search. Give the model a tool that queries the database.
- **You need aggregation.** "How many tickets mentioned refunds last month?" requires counting over all records. Retrieval only returns the top few matches.
- **The task is about behavior, not knowledge.** If you want the model to adopt a format or tone, better instructions or examples are usually the answer, not retrieval.

## A minimal RAG setup on Postgres

If you already run Postgres, the pgvector extension lets you store and search vectors next to your relational data, with permissions, joins and transactions you already understand.

**Schema:**

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
  id          bigserial PRIMARY KEY,
  doc_id      text NOT NULL,
  title       text NOT NULL,
  url         text,
  content     text NOT NULL,
  embedding   vector(1024) NOT NULL,  -- must match your embedding model's dimensions
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- Approximate nearest-neighbor index for cosine distance
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
```

Set the `vector(…)` dimension to whatever your embedding model outputs, and use the same model for documents and queries.

**Retrieval query:**

```sql
SELECT id, title, url, content,
       1 - (embedding <=> $1::vector) AS similarity
FROM chunks
ORDER BY embedding <=> $1::vector
LIMIT 5;
```

`<=>` is pgvector's cosine distance operator, so ordering by it ascending returns the closest chunks. From Node with the `pg` driver, you can pass the query embedding as `JSON.stringify(embeddingArray)`, which produces the `[0.1,0.2,…]` text format pgvector accepts.

**Generation prompt:**

```text
Answer the user's question using ONLY the sources below.
Cite sources inline as [1], [2] matching the source numbers.
If the sources don't contain the answer, say you don't know and
suggest contacting support. Don't use outside knowledge.

Sources:
[1] {title_1}: {content_1}
[2] {title_2}: {content_2}
...

Question: {question}
```

Numbering the sources and requiring inline citations gives users something to check, and gives you something to evaluate.

## A worked example

Lumen Analytics has 400 help-center articles. A user asks: "Can I export a dashboard to PDF on the Starter plan?"

- **Retrieval** returns the "Exporting dashboards" article (which explains PDF export) and the "Plan comparison" article (which lists export formats by plan).
- **Generation** answers: "PDF export is available on Team and Business plans, not Starter [2]. On Starter you can export CSV [1][2]," with links to both.

Now suppose the plan-comparison article wasn't retrieved. A well-instructed model should say it can't confirm whether Starter includes PDF export, rather than guessing from the first article. **That "I don't know" behavior is a feature.** Test for it explicitly.

## Getting from demo to production

**Chunking matters more than people expect.** Split on headings and paragraphs, keep the document title with each chunk, and add a little overlap between chunks so that sentences near a boundary aren't orphaned. Inspect real chunks by eye before tuning anything else.

**Add keyword search (hybrid retrieval).** Embeddings are great for paraphrases and weak for exact strings like error codes, SKUs and function names. Postgres full-text search handles those well. Run both searches and merge the ranked lists with reciprocal rank fusion, where each result scores `1 / (60 + rank)` in each list and the scores are summed.

**Rerank when quality matters.** Retrieve 20–50 candidates cheaply, then use a reranking model to pick the best 5 for the prompt.

**Enforce permissions in the query.** If users should only see some documents, filter in SQL (for example by `tenant_id`) *before* anything reaches the model. Never rely on the prompt to hide data.

**Keep the index fresh.** Re-embed changed documents, delete chunks of removed ones, and store `updated_at` so answers can prefer current content.

## How to know if it's working

Don't judge RAG by a handful of demo questions. Build a small eval set of 30–100 real questions, each with the document(s) that contain the answer, and measure two things separately:

- **Retrieval:** did the right chunk appear in the top *k* results? (recall@k)
- **Answers:** is the answer correct, supported by the cited sources, and does the model say "I don't know" when the sources don't cover the question?

Separating the two tells you where to fix things. Bad retrieval needs chunking or search changes; bad answers with good retrieval need prompt or model changes.

## Common mistakes

- **Mixing embedding models** between ingestion and queries. The vectors aren't comparable.
- **Chunks too small to make sense on their own**, or too big to be specific. Read your chunks.
- **No "not found" path**, which leads the model to answer from general knowledge and hallucinate.
- **Trusting citations blindly.** Models can cite a source that doesn't fully support the claim. Your eval should check support, not just the presence of a citation.
- **Putting sensitive data in prompts** that users shouldn't see. Filter by permissions first.

## Keep going

This guide covers the shape of RAG. Building one that holds up is the subject of [RAG on Postgres: Chat with Your Data](/courses/rag-pgvector), six hands-on lessons covering when to use RAG, chunking and embeddings, pgvector storage and search in SQL, hybrid search with reranking, grounded answers with citations, and evaluating retrieval and answers. Lesson 1 is free, and you'll write real, runnable code in every lesson.
