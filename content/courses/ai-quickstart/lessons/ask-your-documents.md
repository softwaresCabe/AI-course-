The answers you need most are usually buried in documents you don't have time to read. AI can read them in seconds, but only a well-asked question gets you an answer you can trust.

## The problem: one clause, 38 pages

Priya runs procurement at Cobalt Ridge Outfitters, an outdoor-gear retailer. Their freight contract is up for renewal, and her CFO wants to know three things by tomorrow: when it auto-renews, how much notice they need to give to cancel, and whether the carrier can raise rates mid-term. The contract is 38 pages.

She uploads it and asks, "Can they raise rates?" The AI replies, "Yes, carriers typically include fuel surcharge adjustments." That's true of *contracts in general*, and useless for *this* one.

## The technique: attach, ground, quote, verify

**1. Attach the file.** Start a new chat and look for a paperclip or plus icon near the message box (menus move around, so look for "attach" or "upload"). Most assistants accept PDFs, Word documents, slides and spreadsheets.

**2. Ground it.** Tell the AI to answer *only* from the document. This is the single biggest upgrade.

**3. Ask for quotes and locations.** A quote plus a section number turns a claim into something you can check.

**4. Allow "not there."** Explicitly permit "Not in document." Without that permission, the AI tends to fill gaps with what's typical.

**5. Verify what you'll act on.** Use your find shortcut (Ctrl+F or Cmd+F) to locate each quote in the original, and read the sentences around it.

## A worked example

Priya's improved prompt:

```text
Answer using only the attached freight services agreement.
For each answer:
- Quote the exact sentence(s) you're relying on
- Give the section number
- If the agreement doesn't address it, reply "Not in document"

1. When does the agreement auto-renew, and for how long?
2. How much notice must we give to cancel, and how?
3. Can the carrier change rates during the term? Under what conditions?
4. Does the agreement cap annual rate increases?
```

The response now looks like this (abbreviated):

> **3. Rate changes:** Yes, for fuel only. "Carrier may adjust the fuel surcharge monthly in accordance with Schedule B." (Section 7.2)
> **4. Cap on increases:** Not in document.

Priya searches for "Schedule B" and finds something the AI's answer didn't mention: Section 7.3 says base rates can *also* change with 60 days' written notice. The quote was real, but the answer was incomplete, which is exactly why you read around the quote. She now has a precise question for her CFO and for the carrier.

## Questions that work well

- **Specific facts:** dates, amounts, deadlines, obligations, who's responsible.
- **Comparisons:** attach two versions and ask, "What changed between these, section by section?"
- **Plain English:** "Explain Section 12 in two sentences for a non-lawyer."
- **Red flags:** "What in this document is unusual or unfavorable to us?" This is a starting point for a conversation with an expert, not a replacement for one.

## Pitfalls

- **Scanned documents.** Photos or scans of printed pages may be read poorly. If answers look odd, try a text-based version.
- **Very long files.** Some tools may not read everything in a very large file. Ask about specific sections, or split the document.
- **Skipping the policy check.** Before uploading anything, confirm your company allows that document in that tool. Lesson 5 covers this.
- **Trusting "Not in document" blindly.** It's a strong hint, not proof. Skim the likely sections yourself for anything important.

## Recap

- Ground the AI: answer only from the document, with quotes and locations.
- Make "Not in document" an acceptable answer so it stops filling gaps.
- Verify every quote you'll act on, including the sentences around it.

**Next:** you'll learn where AI is most likely to make things up, and a fast way to catch it.
