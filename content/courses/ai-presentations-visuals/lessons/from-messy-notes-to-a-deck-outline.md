Most bad decks aren't ugly, they're unclear. AI can make a muddled deck look polished in seconds, so the real skill is getting the story right before any design happens.

## The problem: forty slides, no point

Jordan, an operations manager at a mid-sized distributor, has a quarterly review with the leadership team on Thursday. Their notes are a mix of meeting bullets, a spreadsheet export and half-finished thoughts. The last review deck ran to 38 slides, and the one decision Jordan needed (approval for a second shift) came up with four minutes left.

## The technique: one message per slide

### 1. Write action titles

Every slide gets one message, and its title states that message as a full sentence:

| Topic title | Action title |
|---|---|
| Q3 results | Q3 orders grew 12%, led by repeat customers |
| Warehouse capacity | We hit 94% capacity in September, so late shipments doubled |
| Next steps | A second shift would clear the backlog in six weeks |

**The titles-only test:** read just the titles, top to bottom. If they tell the whole story, the deck works.

### 2. Give the AI context and your raw notes

```text
Audience: leadership team. Goal: approve a second warehouse shift.
Time: 15 minutes.
Turn my notes into a deck outline of 7 slides, structured as
situation, problem, recommendation, ask.
For each slide: an action title (a full-sentence takeaway),
2-3 supporting points, and the evidence or visual it needs.
Use only facts in my notes. Mark gaps as [NEED DATA].

[PASTE NOTES]
```

The last line is the most important. It stops the AI from filling holes with plausible-looking numbers.

### 3. Pressure-test the story

Ask a follow-up:

```text
Which slides could be cut without weakening the argument?
Which three claims would a skeptical CFO challenge, and what
evidence would answer them?
```

Cut what doesn't earn its place, and gather the evidence for the challenged claims.

### 4. Only then, generate slides

Many presentation apps and AI slide generators can turn an outline into draft slides. Paste the **approved outline**, not your raw notes. Then:

- Check every number against the source. Generators sometimes add filler statistics.
- Keep slides to roughly 30 words; move detail into speaker notes.
- Replace generic layouts with the visual each slide actually needs (a chart, a diagram, one image).

## Worked example

Jordan's first outline from the AI had nine slides. The pressure test flagged two that repeated the capacity data, so Jordan cut them. The CFO-challenge question surfaced a gap: the cost of a second shift. Jordan's notes didn't include it, so the outline showed `[NEED DATA: shift cost]` instead of inventing a figure. Jordan got the number from finance and moved the recommendation to slide three.

The final titles read like a one-paragraph memo. The decision came up in minute five, and was approved.

## Pitfalls

- **Designing first.** A beautiful template won't fix an unclear argument.
- **Burying the ask.** If the decision is on the last slide, you may run out of time.
- **Trusting generated numbers.** Every figure needs a source you can point to.
- **Topic titles.** "Overview" tells the audience nothing to remember.

## Recap

- One message per slide, stated as a **full-sentence action title**.
- Give the AI **audience, goal and time**, and tell it to **use only your facts**.
- Pressure-test the story, then **generate slides from the approved outline**.

**Next:** you'll write image prompts that give you visuals worth putting on those slides.
