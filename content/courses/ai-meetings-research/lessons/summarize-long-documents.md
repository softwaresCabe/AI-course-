"Summarize this" is the most common prompt people use on long documents, and one of the riskiest. A summary keeps what the AI thinks is important. In this lesson you'll make it keep what *you* need, with section references you can check, and an explicit list of what isn't there.

## The problem

Cobalt Logistics is about to sign a 42-page master services agreement with ShelfSense, a warehouse software vendor. Dana's COO wants "the key points" by tomorrow. Dana asks an AI for a summary and gets a pleasant page about "a comprehensive partnership covering software access, support and data security." It doesn't mention that the contract auto-renews, how much notice is needed to cancel, or what happens to Cobalt's data afterward.

The summary wasn't wrong. It just answered a different question than the one the COO has: **"What are we committing to, and what could hurt us?"**

## Step 1: Start from the reader and the decision

Before prompting, write one line: **who will read this, and what will they decide?** "The COO decides whether to sign, and cares about cost exposure, lock-in and data risk." That sentence changes everything the AI looks for.

## Step 2: Extract before you summarize

Turn the reader's concerns into specific questions, and demand evidence:

```text
I've attached a 42-page software agreement. The reader is our COO,
who must decide whether to sign. For each topic below, give:
what the contract says (plain English), the section number, and a
short exact quote. If the contract doesn't address a topic, write
NOT FOUND. Don't fill gaps with what contracts usually say.

Topics: term and auto-renewal; notice needed to cancel; price
increases; liability cap; who owns our data and how the vendor may
use it; data deletion after termination; uptime commitments and
credits; our termination rights.
```

A strong response:

| Topic | What it says | Section |
|---|---|---|
| Auto-renewal | Renews for 12-month periods unless notice is given | 11.2 |
| Notice to cancel | At least 90 days before the term ends, in writing | 11.2 |
| Price increases | Up to 7% at each renewal | 6.4 |
| Liability cap | Fees paid in the previous 12 months | 14.1 |
| Data use | Vendor may use aggregated, de-identified data to improve services | 9.3 |
| Uptime | 99.5% monthly; credits capped at 10% of the monthly fee | Schedule B |
| Data deletion | **NOT FOUND** | — |

That last row is the most valuable line in the table. **What a document doesn't say can matter as much as what it does**, and a free-form summary would never tell you.

## Step 3: For very long documents, go section by section

Very long inputs can push a model's limits, and models sometimes pay less attention to material buried in the middle of a long text. For anything over roughly 50 pages, or for a pile of documents, work in two passes:

1. **Map:** summarize each section or chapter separately against your questions.
2. **Reduce:** combine those section notes into the final brief.

It takes a few more minutes and misses far less.

## Step 4: Write the brief for the reader

Now ask for the summary, built from the extraction:

```text
Using only the table above, write a one-page brief for the COO:
- Bottom line (3 bullets)
- Decisions or negotiation points needed
- Risks, each with its section number
Keep section numbers so anyone can check the source.
```

The bottom line Dana sends:

> - 12-month auto-renewal with a 90-day cancellation window (s. 11.2). Set a calendar reminder or we're locked in for another year.
> - Prices can rise up to 7% per renewal (s. 6.4).
> - The contract is silent on deleting our data after termination. We should ask for a deletion clause before signing.

## Step 5: Verify, then get the right expert

- **Search the document for each quoted section** and read the surrounding paragraph. Quotes can be slightly off, and the clause next door may change the meaning.
- **Check every number** (days, percentages, amounts) against the original.
- **Confirm NOT FOUND items** with a quick search for related terms ("delete," "return," "destroy").

For contracts, an AI summary helps you ask better questions. It isn't legal advice, and important agreements still need review by someone qualified. The same goes for medical, financial and regulatory documents.

## Privacy

Contracts, board papers and HR documents are usually confidential. Use AI tools your company has approved for that kind of material, and check whether uploads may be retained or used for training under your account's settings.

## Pitfalls

- **Generic summaries** that answer the AI's question, not your reader's.
- **Accepting gaps silently.** Always require NOT FOUND.
- **Trusting quotes without reading the context** around them.
- **One giant pass** over a very long document.

## Recap

- Name the reader and the decision, then extract with section numbers and quotes.
- Require NOT FOUND for gaps; they're often the most important finding.
- Go section by section for long documents, verify quotes and numbers, and involve experts where it matters.

**Next:** you'll run sourced research with AI and verify the answers before you rely on them.
