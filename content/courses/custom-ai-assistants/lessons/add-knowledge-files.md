Knowledge files are what make an assistant *yours* instead of a generic chatbot. But uploading the whole shared drive usually makes answers worse, not better. This lesson shows you how to build a small, clean knowledge set that works.

## The problem: more files, worse answers

For the first version of the Fernhill Reply Assistant, Marcus uploaded 14 files: the full help center export, a 2023 pricing PDF, the 2026 pricing sheet, two versions of the refund policy, a sales deck, an onboarding slide deck and a Slack export of "tricky tickets."

Within a day, agents reported that the assistant quoted the old refund window, described a feature from the sales deck that hadn't shipped, and missed the help article on calendar sync entirely.

## How assistants use your files

The details vary by tool, but the pattern is similar. When someone asks a question, the tool **searches your files for passages that look relevant** and hands those passages to the model along with the question. With a small set of files, some tools can include everything; with a larger set, the model only sees what the search found.

Two consequences follow:

- **The model reads; it doesn't memorize.** If the search surfaces the wrong passage, or two conflicting ones, the answer suffers.
- **Every extra file is competition.** The outdated refund policy competes with the current one every single time.

## The technique: curate, clean, structure, connect

**1. Curate.** Pick the fewest documents that are authoritative and current. For each candidate, ask: "If this file and another disagree, which one is right?" Keep only the one that's right.

**2. Clean.** Delete outdated sections, duplicates, internal chatter and anything that contradicts the source of truth. Add **"Last updated: [date]"** at the top of each file.

**3. Structure.** Use headings that match how users ask ("Cancel a subscription," not "Account lifecycle"). Keep one topic per section. Q&A format works well for FAQs. Text-based files (docs, markdown, text-based PDFs) read best; scanned pages, text inside images and complex tables with merged cells often read poorly, so convert key tables into simple text or CSV.

**4. Connect.** Add a **knowledge map** to your instructions: which file covers which topic, how to cite sources, what to do when files disagree and what to do when nothing covers the question.

And one rule above all: **keep sensitive data out.** Assume anyone who can use the assistant can get at what's in its files, because users can often get it to quote or summarize them, and some tools allow downloads. No customer lists, salaries, credentials, confidential deals, or anything any user shouldn't see.

## A worked example: Fernhill's 14 files become 4

| Before | Decision |
|---|---|
| Full help center export (300 articles) | Cut to the 40 articles behind 80% of tickets → `help-center-top-40.md` |
| 2023 pricing PDF, 2026 pricing sheet | Removed both; pricing questions go to sales, not support |
| Refund policy v1 and v2 | Kept v2 only → `billing-policy-2026-11.md` |
| Sales deck, onboarding slides | Removed; they describe plans and promises, not current behavior |
| Slack export of tricky tickets | Removed; contains customer names. Good answers rewritten into the help file |
| (new) | `known-issues.md`, updated weekly by the support lead |
| (new) | `tone-guide.md`, one page with five before/after examples |

The knowledge map in the instructions:

```text
## Using knowledge files
- How-to questions: help-center-top-40.md
- Refunds, credits, invoices: billing-policy-2026-11.md
- Bugs, outages and workarounds: known-issues.md
- Voice and phrasing: tone-guide.md
End every reply with "Source: <file>, <section>".
If two files disagree, use the most recent "Last updated" date and flag it.
If no file covers the question, flag [NOT IN DOCS]. Do not fill gaps from
general knowledge.
```

**The check:** in a fresh chat, Marcus asks three questions with known answers ("How do I add a second dispatcher?", "Can I get a refund 10 days after renewal?", "Why are bookings duplicating after calendar sync?") and one that isn't covered ("Do you integrate with our accounting software?"). All three known answers come back correct with sources. The fourth gets the [NOT IN DOCS] flag instead of a confident guess. That's a pass.

## Pitfalls

- **Uploading everything "just in case."** Volume is not coverage. It's noise.
- **No dates.** Without "Last updated," nobody knows what's stale.
- **Facts in images.** A price inside a screenshot may be invisible to the search.
- **Forgetting refresh.** A known-issues file that's three months old is worse than none. Assign an owner.

## Recap

- Assistants **search and read** your files; outdated or duplicate files compete with the truth.
- **Curate, clean, structure and connect** with a knowledge map that includes citations and a fallback.
- **Nothing sensitive** goes in. Assume every user can see file contents.

**Next:** you'll test your assistant like a product, with a repeatable set of cases and a score.
