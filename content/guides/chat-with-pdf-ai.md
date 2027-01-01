---
title: How to Ask AI Questions About Your Own Documents
description: Chat with a PDF, contract or report and get answers you can check. A copyable prompt, a worked example with a trap in it, and a two-minute verification routine.
course: ai-quickstart
keywords: [chat with pdf ai, ask ai questions about a document, upload pdf to chatgpt, ai document analysis, ai read pdf]
date: 2027-01-04
---
The answer you need is on page 23 of a PDF you don't have time to read. An AI assistant can find it in seconds. The catch is that it can also give you an answer that sounds right and isn't in the document at all. This guide gives you a prompt that keeps the AI tied to your file, an example you can try right now, and a quick way to check what comes back. It works in ChatGPT, Claude, Gemini or any assistant that accepts files.

## Why "chat with a PDF" goes wrong

Say you upload a supplier agreement and ask, "Can they raise the price?" You might get: "Yes, suppliers can typically adjust prices annually."

Look at the word *typically*. That's an answer about agreements in general, not the one you attached. An AI model has seen a lot of contracts, handbooks and reports in training, so when your question is loose, general knowledge can slip into the answer. Nothing on the screen warns you.

**The fix is to say where answers may come from, and what to do when the answer isn't there.**

## The prompt

Attach your file (look for a paperclip, a plus icon or the word "upload"), then paste this:

```text
Answer using only the attached document.

For each question, give:
- The answer in plain English, in one or two sentences
- The exact sentence(s) you relied on, copied word for word
- The section or page number

Check the whole document, not just the first section that matches.
If sections affect each other, say so.
If the document doesn't address a question, write "Not in document."
Don't fill gaps with what documents like this usually say.

Questions:
1. [QUESTION]
2. [QUESTION]
```

Each part has a job:

- **"Only the attached document"** rules out general knowledge as a source.
- **Exact quotes with locations** turn a claim into something you can look up.
- **"Check the whole document"** matters because rules and their exceptions often sit pages apart.
- **"Not in document"** gives the AI an honest way out. Without it, a gap is an invitation to guess.

## Try it on this example

Northwind Outfitters, a fictional outdoor retailer, rents its warehouse shelving. Here are a few clauses from the made-up agreement:

```text
4.1 This agreement runs for 24 months from the start date, then renews
    for successive 12-month periods.
4.2 Either party may prevent renewal by giving written notice at least
    60 days before the current period ends.
6.1 The monthly fee is fixed for the first 12 months.
6.3 Supplier may adjust the delivery surcharge each quarter in line
    with Schedule B.
9.2 Notices must be sent by recorded mail to the address in Schedule A.
    Email is not valid notice.
```

Paste those clauses under the prompt (change "attached document" to "text below") and ask:

```text
1. How do we stop this renewing, and by when?
2. Can the supplier raise what we pay?
3. Is there a cap on increases?
```

Here's what a good set of answers needs to contain:

| Question | A good answer | Where |
|---|---|---|
| Stopping renewal | Written notice at least 60 days before the period ends, **by recorded mail, not email** | 4.2 and 9.2 |
| Price rises | The delivery surcharge can change every quarter. The monthly fee is fixed for 12 months only, and these clauses don't say what happens after that | 6.3 and 6.1 |
| Cap | Not in document (Schedule B might say, and it isn't included here) | None |

The first question has a trap in it. Clause 4.2 looks like a complete answer, so a hurried reader, human or AI, can stop there and send an email that doesn't count as notice. The part that matters is three clauses further down. **A real quote can still be an incomplete answer.**

## Check the answer in two minutes

You don't need to re-read the whole file. You need to check the parts you'll act on.

1. **Search for each quote** in the original with Ctrl+F or Cmd+F. Try a short, distinctive phrase, because line breaks in PDFs can hide a match. If the words truly aren't there, throw the answer out.
2. **Read around the quote.** Look at the paragraph before and after, plus any section or schedule it mentions.
3. **Compare every number** yourself: dates, amounts, percentages, notice periods.
4. **Test "Not in document."** Search for two or three related words. For a price cap, try "cap," "maximum" and "increase."

Our guide on [how to fact-check AI answers](/guides/how-to-fact-check-ai) covers what to do when the source isn't a file you have.

## Questions that get useful answers

Specific questions beat "summarize this." Some patterns to borrow:

- **Find an obligation:** "What do we have to do, by when, and what happens if we don't?"
- **Compare versions:** "Here are the old and new versions. List every change that affects cost, dates or responsibilities, with the section number in each."
- **Translate:** "Explain section 12 in two sentences for someone who isn't a lawyer."
- **Look for gaps:** "What would you expect a document like this to cover that this one doesn't?" Here you *are* asking for general knowledge, so keep it in a separate message and treat the answer as a list of things to look into.
- **Prepare to talk to an expert:** "List five questions I should ask our lawyer about this, with the section behind each one."

If you don't know what to ask yet, start with: "List the topics this document covers, with section numbers." Then ask about the ones that matter. That habit, along with a few other everyday wins, is taught in our free course [AI Quickstart: Get Real Work Done with AI Today](/courses/ai-quickstart).

## When the answers look wrong

- **It's a scan.** A photographed or scanned page may have no readable text behind it, and the AI can misread it. If you can't select words in the PDF, look for a text version or run text recognition on it first.
- **The file is very long.** Some tools only look at parts of a large file for each question. Ask about one section at a time, or split the document.
- **Tables came through scrambled.** Columns can lose their order. For figures that matter, upload the original spreadsheet instead of a PDF of it.
- **The chat has drifted.** After many messages, the AI may lean on its own earlier answers. Start a new chat, attach the file again and repeat the prompt.

## Before you upload anything

A document usually holds more than the part you care about: names, signatures, bank details, somebody else's confidential terms. Before you attach it:

- Check that your company allows **this type of document** in **this tool**.
- If you only need one section, paste that section with names removed rather than uploading the whole file.
- Look for a confidentiality clause. The document itself may restrict who you can share it with.

See [what not to share with AI at work](/guides/what-not-to-share-with-ai-at-work) for a simple way to sort what's safe to paste.

And know where to stop. AI is a good way to *find* the clause and prepare your questions. It isn't legal, medical or financial advice, so an important document still needs a qualified person to read it.

## Keep going

Pick one document you've been avoiding, write three specific questions, and run the prompt. Then check one quote. If you'd like to practice with a guided exercise, lesson 3 of [AI Quickstart: Get Real Work Done with AI Today](/courses/ai-quickstart) covers exactly this, and lesson 4 shows you how to catch made-up answers. The whole course is free, and it's taught by Nova, one of our AI teachers.
