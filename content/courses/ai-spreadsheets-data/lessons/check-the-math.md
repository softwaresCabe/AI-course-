AI analysis fails in a sneaky way: the answer looks polished, the table is formatted, and one number is wrong. In this lesson you'll learn a four-check routine that catches the most common errors in about five minutes, before your name is on the slide.

## The problem

Harbor & Pine runs two shops: a small downtown store and a busy online store. Leo asks an AI assistant for the combined average order value (AOV) and gets this:

> "Downtown AOV is $50 across 100 orders. Online AOV is $80 across 900 orders. Combined AOV is **$65**."

It sounds reasonable. It's wrong. The AI averaged the two averages. The true combined AOV is total revenue divided by total orders:

```text
Downtown: 100 orders × $50 = $5,000
Online:   900 orders × $80 = $72,000
Combined: $77,000 ÷ 1,000 orders = $77
```

A $12 error on the headline metric, delivered with total confidence. **AI errors rarely look like errors. That's why you need a routine, not a gut feeling.**

## The four checks: Count, Total, Spot, Sense

**1. Count.** Did it use the rows you think it used?
Ask: "How many rows did you include after filtering, and which filters did you apply?" Compare with your own count, for example `=COUNTIFS(C:C, "Bedding", H:H, "N")` in your sheet. A mismatch means a filter, a parsing problem, or dropped blanks.

**2. Total.** Does the grand total match your source?
If the AI's category totals add up to $391,200 for Q3 but `=SUM()` on the same column in your sheet says $398,700, something was excluded or double-counted. Find out what before going further.

**3. Spot.** Recompute two or three numbers a different way.
Pick the number that matters most (usually the headline) and one random number. Rebuild them with a pivot table or SUMIFS. **An independent method is what makes this a check**, not asking the same AI "are you sure?"

**4. Sense.** Does it make sense?
- Do percentages of a whole add to about 100%?
- Is the order of magnitude plausible? (A coffee shop with a $4,000 average ticket is a parsing error.)
- Are you dividing by the right thing?

## The six usual suspects

When a check fails, it's usually one of these:

| Error | Example | Fix |
|---|---|---|
| Averaging averages | $65 instead of $77 above | Recompute from totals: sum ÷ count |
| Percent vs. percentage points | Conversion rate 4% → 5% reported as "up 1%" | It's +1 percentage point, which is a 25% increase |
| Wrong denominator | Return rate as returns ÷ all orders instead of ÷ delivered orders | Define the metric before you ask |
| Silent filters | Rows with a blank region dropped from the total | Ask for row counts before and after each filter |
| Date misreads | 03/04 read as April 3 instead of March 4 | State the date format up front |
| Double counting | Order totals repeated on every line item after combining two files | Check totals before and after any merge |

## A worked check

Leo's AI analysis says: "Bedding net revenue in September was $52,700, up 27.9% from July." Here's the five-minute check:

1. **Count:** Leo asks how many September Bedding orders were included: 611. His sheet: `=COUNTIFS(C:C, "Bedding", B:B, ">="&DATE(2026,9,1), B:B, "<"&DATE(2026,10,1), H:H, "N")` also returns 611. ✓
2. **Total:** The AI's Q3 total across all categories matches his sheet's SUM of net revenue. ✓
3. **Spot:** He builds net revenue in a helper column (`=F2-G2`), then a SUMIFS for September Bedding: $52,700. ✓ He checks July the same way, then the change: `=(52700-41200)/41200` = 27.9%. ✓
4. **Sense:** Bedding is about 38% of September revenue ($52,700 of $139,500). Plausible for a home goods shop heading into fall. ✓

Four ticks. Now he can present it.

## Make the AI help you check

AI can't verify itself, but it can make checking easier:

```text
For each number in your answer, show: the formula or calculation used,
the rows included (count), and any filters or assumptions. Then give me
a SUMIFS or COUNTIFS formula I can paste into my sheet to reproduce
the two most important numbers.
```

And when a tool offers to do math "in its head" in plain chat, prefer asking it to use its analysis feature, or do the arithmetic in your spreadsheet. Language models can slip on multi-step arithmetic when they're not running code.

## Pitfalls

- **Asking "are you sure?"** The AI may cheerfully confirm a wrong answer, or "fix" a correct one.
- **Only checking numbers that surprise you.** Check the headline number even when it looks right.
- **Verifying against a copy that's already been filtered.** Go back to the original export.

## Recap

- Run Count, Total, Spot, Sense on every analysis that leaves your desk.
- Recompute key numbers with an independent method, such as a pivot table or SUMIFS.
- Know the usual suspects: averaged averages, points vs percent, wrong denominators.

**Next:** you'll combine everything into a weekly report you can produce in minutes, every week.
