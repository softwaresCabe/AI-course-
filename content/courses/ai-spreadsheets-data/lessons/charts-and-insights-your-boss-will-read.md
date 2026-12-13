Your boss won't read your spreadsheet. They'll read one chart title and maybe three bullets. In this lesson you'll use AI to find the real story in your numbers, pick the right chart, and write a headline that says what matters in one sentence.

## The problem

Back at Fernhill Outdoor, Priya has the quarterly numbers:

```text
Region,Q2 Revenue,Q3 Revenue
North,182400,196100
South,154900,161300
East,210700,224800
West,198300,174500
```

Her first draft is a clustered column chart titled "Revenue by Region, Q2 vs Q3." It's accurate, and it makes the reader do all the work. Which bar matters? Is this good or bad? What should anyone do?

## The technique: question, chart, headline, three bullets

**1. Start with the question the reader has.** "Are we growing, and where's the problem?" beats "show revenue by region."

**2. Pick the chart that answers that question.**

| The question | Use | Avoid |
|---|---|---|
| How did it change over time? | Line chart | Pie charts, 3D anything |
| Which is biggest or smallest? | Bar chart, sorted | Unsorted bars |
| What share of the total? | Stacked bar, or a pie with ≤ 5 slices | Pies with 12 slivers |
| Do two things move together? | Scatter plot | Dual-axis lines (easy to mislead) |

**3. Write the title as the takeaway.** "Revenue by Region" is a label. **"Q3 revenue grew 1.4%, held back by a 12% drop in West"** is a headline.

**4. Add three bullets: What, So what, Now what.** What happened, why it matters, and the next step.

## Let AI draft, you decide

AI is good at scanning numbers for patterns and drafting candidate headlines. It's not good at knowing what your boss cares about. So ask for options, with the numbers that back each one:

```text
You're a business analyst preparing one slide for a busy VP of Sales.
Data (USD revenue by region): [PASTE TABLE]

1. Calculate % change Q2→Q3 for each region and the total.
2. Propose 3 candidate headlines (max 15 words each), each stating
   a specific number. Under each, show the calculation behind it.
3. Recommend one chart type for the strongest headline and say why.
4. Draft 3 bullets: What, So what, Now what. Don't invent causes;
   if a cause is unknown, say what we'd need to check.
```

A strong response gives you numbers you can verify in your sheet:

- Total: $746,300 → $756,700, **+1.4%**
- North +7.5%, East +6.7%, South +4.1%, West **−12.0%** (−$23,800)
- Without West, the other three regions grew **6.2%** ($548,000 → $582,200)

And bullets like these:

> **What:** West fell 12% ($198K → $175K) while every other region grew 4–8%.
> **So what:** Excluding West, Q3 growth would have been 6.2%, not 1.4%.
> **Now what:** Check whether West's drop is concentrated in a few large accounts or spread across all of them before deciding on a fix.

Notice the "Now what" doesn't claim to know *why* West fell. That's on purpose. If you have context (a rep left in July, a key account paused), add it yourself.

## Build the chart

For this headline, the best chart is **a sorted horizontal bar chart of % change by region, with West in a contrasting color**. One glance shows three bars to the right of zero and one to the left.

You can build it two ways:

- **In your spreadsheet:** add a % change column with `=(C2-B2)/B2`, format it as a percentage, sort, and insert a bar chart. If you get stuck, describe what you want to the AI and ask for the steps for your app; menus move around, so look for "Insert chart."
- **In the AI tool:** if it can run analysis, ask it to draw the chart and give you the image. Check the axis and labels before you paste it anywhere.

## Get a second opinion on your draft

Before sending, ask the AI to play the skeptic:

```text
Here's my slide title, chart description and bullets: [PASTE].
What would a busy executive misread or question? What's missing?
```

It will often catch things like a y-axis that doesn't start at zero, a percentage without its base, or a bullet that implies a cause you haven't proven.

## Pitfalls

- **Truncated axes on bar charts.** Bars should start at zero, or small differences look huge.
- **Percent without the base.** "+50%" on a $2,000 line item isn't a headline.
- **Letting AI invent the "why."** Unproven causes in a headline get repeated as fact.
- **Too many charts.** One chart that answers the question beats six that describe the data.

## Recap

- Start from the reader's question, then choose the chart that answers it.
- Title = takeaway with a number. Bullets = What, So what, Now what.
- Ask AI for options and a critique; verify every number in your sheet.

**Next:** you'll learn a quick routine for checking AI's math before it reaches anyone else.
