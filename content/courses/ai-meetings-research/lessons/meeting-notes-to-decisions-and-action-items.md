A one-hour meeting produces a transcript of 9,000 words and, usually, about six things that actually matter: what was decided, who's doing what, and what's still open. In this lesson you'll turn a messy transcript into those six things, with evidence for each one, in under five minutes.

## The problem

Dana runs operations at Cobalt Logistics, a regional delivery company. Her weekly ops sync is recorded and transcribed automatically. Last month she pasted a transcript into an AI tool, asked for "a summary," and sent it around. It said the team had "decided to credit Harlow Foods for late deliveries." Nobody had decided that. Someone had asked about it. The finance lead spent a morning untangling it.

Generic summaries blur the line between **what was said, what was suggested and what was decided.** That line is the whole point of meeting notes.

## The technique: structure, rules and evidence

Ask for a fixed structure, not a summary:

1. **Decisions:** only things the group clearly agreed to.
2. **Action items:** owner, task, due date.
3. **Open questions:** raised but not resolved.
4. **Risks or blockers** mentioned.

Then add rules that stop the AI from "helping" too much, and ask for **evidence: a timestamp or short quote for every item.** Evidence turns a summary you have to trust into one you can check.

## A worked example

Here's an excerpt from Dana's transcript:

```text
[00:03:12] Dana: OK, Harlow Foods. They've had three late deliveries this month.
[00:03:20] Mei: Four, actually. The one on the 9th counts. They want a call this week.
[00:03:31] Raj: Two of those were the Route 9 detour. We should maybe look at moving their slot earlier.
[00:03:40] Dana: Let's do it. Move Harlow to the 6 a.m. slot starting Monday. Raj, can you sort the driver schedule?
[00:03:47] Raj: Yep, by Thursday.
[00:03:52] Mei: I'll set up the call with their ops manager.
[00:04:05] Tom: Are we crediting them for the late ones? Contract says 5% per late delivery.
[00:04:12] Dana: Let's not decide that today. Someone should check what we did for Pellam last year.
[00:04:20] Tom: The new fuel cards, still on track for the 1st?
[00:04:24] Raj: Should be, pending the vendor.
```

The prompt:

```text
Below is a meeting transcript. Produce:
1. DECISIONS: only items the group clearly agreed to.
2. ACTION ITEMS: table with Owner | Task | Due | Evidence (timestamp).
3. OPEN QUESTIONS: raised but not resolved, with who raised them.
4. RISKS / BLOCKERS.

Rules:
- Use only what's in the transcript. Don't infer decisions from
  suggestions ("we should maybe..." is not a decision).
- If no one owns a task, write UNASSIGNED. If no due date was said,
  write "not set". Don't invent either.
- If people disagree on a fact, list it under open questions.
- Give a timestamp for every item.
```

The result:

> **Decisions**
> 1. Move Harlow Foods to the 6 a.m. delivery slot starting Monday. (Dana, 03:40)
>
> **Action items**
>
> | Owner | Task | Due | Evidence |
> |---|---|---|---|
> | Raj | Update driver schedule for Harlow's 6 a.m. slot | Thursday | 03:40–03:47 |
> | Mei | Set up call with Harlow's ops manager | This week | 03:20, 03:52 |
> | UNASSIGNED | Check how Pellam's late-delivery credits were handled last year | not set | 04:12 |
>
> **Open questions**
> - Should Harlow be credited for late deliveries? Contract says 5% per late delivery. Deferred by Dana. (04:05–04:12)
> - Number of late deliveries this month: 3 (Dana) or 4 (Mei)? (03:12–03:20)
>
> **Risks**
> - Fuel cards for the 1st depend on the vendor. (04:24)

Look at what the rules did. The credit question stayed a question. The Pellam check got flagged as UNASSIGNED instead of quietly handed to someone. The 3-versus-4 disagreement surfaced instead of being averaged away. **Dana's next step is obvious: assign the Pellam check before she sends the notes.**

## Check it in two minutes

- **Verify every decision** against its timestamp. Decisions are where mistakes hurt most.
- **Scan names and numbers.** Transcription often mangles names ("Pellam" might be "Pelham") and figures.
- **Send for correction.** End the notes with "Reply by 5 p.m. if anything is wrong." The attendees are your best fact-checkers.

## Recording, consent and privacy

Tell people when a meeting is being recorded or transcribed, and follow your company's rules and local law on consent. Transcripts often contain sensitive material: customer issues, performance comments, pricing. Use the AI tools your company has approved, and don't paste transcripts from confidential meetings into personal accounts.

## Pitfalls

- **Asking for "a summary."** You'll get a smooth paragraph that hides who owns what.
- **Suggestions upgraded to decisions.** The "don't infer decisions" rule prevents most of this.
- **Invented owners and dates.** UNASSIGNED and "not set" are useful outputs, not failures.
- **Skipping the human check** because the notes look tidy.

## Recap

- Ask for decisions, action items, open questions and risks, not a summary.
- Add rules against inference, and demand a timestamp for every item.
- Verify decisions, fix names and numbers, then send for correction.

**Next:** you'll summarize long documents without losing the details that matter.
