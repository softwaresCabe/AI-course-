Voltway's first support-bot demo told a customer the e-bike battery warranty lasts three years. The real policy says two. The model wasn't broken; it simply had never seen Voltway's policy, so it guessed. This lesson shows you when retrieval fixes that kind of problem, and when a different tool fits better.

## The problem: models don't know your data

An LLM knows what was in its training data, up to a cutoff, imperfectly. It doesn't know your warranty policy, last week's service bulletin, or which dealer a customer bought from. Ask anyway and you get a fluent, confident guess.

**Retrieval-Augmented Generation (RAG)** fixes this by fetching the relevant passages at question time and putting them in the prompt, so the model answers from your sources instead of from memory. You get fresher answers, citations a human can check, and a natural place to enforce who can see what.

## How a RAG system is shaped

Every RAG system has two halves:

```text
INDEXING (offline, when docs change)
  documents → parse → chunk → embed → store (text + vector + metadata)

QUERYING (online, per question)
  question → retrieve top-k chunks → (rerank) → prompt with sources → answer + citations
```

In this course you'll build both halves on **Postgres with the pgvector extension**. If your app already runs Postgres, your vectors live next to your relational data: one backup, one permission model, real transactions and joins.

## When RAG is the wrong tool

RAG is for questions whose answers live in **unstructured text you can't fit in every prompt**. Plenty of questions aren't like that:

| Question | Best tool | Why |
|---|---|---|
| "What does error E-217 mean?" | RAG | Answer sits in one passage of a big manual set |
| "How many warranty claims did we get last week?" | SQL (read-only role) | It's an aggregation over rows, not a passage |
| "Summarize this one 20-page contract" | Long context | Just send the whole document |
| "Reply in our brand voice" | Prompting or examples | It's a style, not a fact |
| "What's the weather in Denver?" | A live API tool | Data changes by the minute |

Long context windows don't make RAG obsolete. For a handful of documents, stuffing them in the prompt is simpler. At hundreds or thousands of documents, retrieval still wins on **cost, latency, freshness and access control**. Fine-tuning teaches style and format; it's a poor way to teach facts that change.

## A worked example: Voltway's question log

Voltway exported 200 real support questions and tagged each one:

```text
62%  answer is in manuals, policies or service bulletins  → RAG
21%  about a specific order or account                    → order API / SQL tool
11%  "is this normal?" troubleshooting with photos        → human agent
 6%  chit-chat, thanks, complaints                        → plain chat, no retrieval
```

That tally becomes the design brief: build RAG for the 62%, route order questions to a tool, and hand photo cases to humans. It also hands you your first test questions, because each RAG-tagged question already has a known source document.

## Write the brief before the code

A one-page brief keeps you honest:

1. **Corpus:** which documents, who owns them, how often they change.
2. **Users and permissions:** who may see what (this becomes metadata like `tenant_id`).
3. **Out of scope:** questions you'll route elsewhere.
4. **Golden questions:** 10–20 real questions, each paired with the document that answers it.
5. **Done means:** for example, "the right document is in the top 5 for 90% of golden questions, and the bot says 'I don't know' instead of guessing."

## Pitfalls

- **Treating RAG as a cure-all.** Numbers, aggregates and live data belong in SQL or API tools.
- **Skipping the golden set.** Without it you can't tell whether a change helped.
- **Ignoring permissions until later.** Retrofitting access control into an index is painful.
- **Indexing junk.** Outdated drafts in the corpus produce confidently outdated answers.

## Recap

- RAG retrieves your passages at question time so answers are grounded and citable.
- Use it for large, changing, unstructured text; use SQL, long context or tools for the rest.
- Start with a brief and a golden set of real questions with known sources.

**Next:** you'll split documents into chunks and turn them into embeddings.
