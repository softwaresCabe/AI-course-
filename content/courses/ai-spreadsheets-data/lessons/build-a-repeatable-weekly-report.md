The first time you use AI for a report, it saves an hour. The tenth time, if you're still improvising prompts and rebuilding formulas, it saves almost nothing. In this lesson you'll build a weekly report system: a sheet that calculates itself and a saved prompt that writes the summary, so next Monday takes 15 minutes.

## The problem

Marcus is operations lead at Tidewater Bike Rentals, with four locations: Pier, Old Town, Lakeside and Station. Every Monday he exports last week's rentals, fiddles with formulas, writes a summary for the owners, and loses most of the morning. Each week looks slightly different, so the owners can't easily compare.

What Marcus needs isn't a smarter prompt. It's **a fixed pipeline: same input, same calculations, same output format.**

## The system: three tabs and one prompt

**Tab 1: Raw.** Paste the weekly export here, always with the same columns. Marcus's export: A Rental ID, B Date, C Location, D Bike Type, E Hours, F Revenue. Never edit or sort this data by hand.

**Tab 2: Calc.** Formulas that read from Raw and key off a single cell: the week's start date in `B1` (a Monday). Change B1, and everything recalculates. Ask AI to write these using the technique from lesson 1. For each location in column A:

```text
Rentals this week (B4):
=COUNTIFS(Raw!C:C, $A4, Raw!B:B, ">="&$B$1, Raw!B:B, "<"&$B$1+7)

Rentals last week (C4):
=COUNTIFS(Raw!C:C, $A4, Raw!B:B, ">="&$B$1-7, Raw!B:B, "<"&$B$1)

Revenue this week (D4):
=SUMIFS(Raw!F:F, Raw!C:C, $A4, Raw!B:B, ">="&$B$1, Raw!B:B, "<"&$B$1+7)

Revenue last week (E4):
=SUMIFS(Raw!F:F, Raw!C:C, $A4, Raw!B:B, ">="&$B$1-7, Raw!B:B, "<"&$B$1)

Revenue change (F4):
=IFERROR((D4-E4)/E4, "n/a")
```

Fill those down for each location and add a Total row. If Raw only holds one week at a time, paste two weeks so "last week" has data, or keep a running history. Raw holding history is better: it lets you add a four-week average later.

**Tab 3: Notes.** Three or four lines of context only a human knows: closures, promotions, staffing, weather.

**The prompt.** Saved once, reused every week.

## The saved report prompt

```text
You're writing the weekly operations summary for the owners of
Tidewater Bike Rentals. They read it on their phones in 2 minutes.

DATA (from our Calc tab, week starting [WEEK START]):
[PASTE CALC TABLE]

NOTES from the operations lead:
[PASTE NOTES]

Write exactly this structure:
1. Headline: one sentence with total revenue and % change vs last week.
2. Location table: Location | Rentals | Revenue | % change.
3. Flags: any location where revenue moved more than 10% either way.
   For each, give context ONLY if it appears in the Notes; otherwise
   write "Cause unknown, Marcus to check."
4. One recommended action for this week.

Rules: use only the numbers above, don't recalculate them, don't
invent causes, and keep it under 180 words.
```

The rules do the heavy lifting. **"Use only the numbers above" and "don't invent causes"** turn the AI from an improviser into a reliable writer.

## A worked week

Marcus sets B1 to the week of September 14, 2026. The Calc tab shows:

| Location | Rentals | Last wk | Revenue | Last wk | Change |
|---|---|---|---|---|---|
| Pier | 412 | 388 | $12,360 | $11,640 | +6.2% |
| Old Town | 297 | 301 | $8,610 | $8,730 | −1.4% |
| Lakeside | 158 | 214 | $4,900 | $6,630 | −26.1% |
| Station | 233 | 219 | $6,520 | $6,130 | +6.4% |
| **Total** | **1,100** | **1,122** | **$32,390** | **$33,130** | **−2.2%** |

His notes: "Lakeside path closed Tue–Thu for city resurfacing. Reopens fully next week."

The AI's summary opens: *"Revenue was $32,390 this week, down 2.2% from last week."* The flag section reads: *"Lakeside −26.1%: the lakeside path was closed Tuesday to Thursday for resurfacing (per notes)."* Pier and Station are up about 6%, under the 10% threshold, so they aren't flagged. Marcus checks two numbers against the Calc tab, adds one sentence about a weekend promotion, and sends it. **Total time: 15 minutes.**

## Store it so it's always ready

Keep the prompt where you'll reuse it: a pinned doc, a text snippet tool, or a project or custom assistant in your AI tool, if your workplace allows it. Many AI tools let you save instructions so you only paste the data each week; look for "projects" or "custom instructions." Wherever it lives, keep a version note when you change it.

## The Monday checklist

1. Paste the export into Raw. Check the row count and date range look right.
2. Set the week start date. Scan Calc for errors or zeros.
3. Update Notes.
4. Run the saved prompt with the Calc table and Notes.
5. Verify the headline number and one flagged number against Calc.
6. Add human judgment, then send.

## Pitfalls

- **Letting AI do the calculations each week.** Formulas calculate; AI writes. That split is what makes it reliable.
- **Changing the export format.** If someone adds a column to the export, your formulas can silently point at the wrong data. Check the headers.
- **Skipping step 5** because "it was right last week."

## Recap

- Raw, Calc, Notes: a fixed structure driven by one date cell.
- A saved prompt with a fixed format and strict rules turns numbers into a summary.
- Verify two numbers and add human context before you send.
