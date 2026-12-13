You know exactly what you want the spreadsheet to calculate. You just don't know the formula. In this lesson you'll describe the result in plain English, get back a formula that works on the first or second try, and prove it's right before anyone else sees it.

## The problem

Priya runs sales ops at Fernhill Outdoor, a small gear retailer. Her manager asks two questions: "How much did the West region sell in October?" and "What commission does each rep earn this month?" Everything she needs is in an Orders tab. She knows SUMIFS exists, but she can't remember the argument order, how to write a date range, or how to handle commission tiers. Twenty minutes of searching later, she's stuck.

AI is excellent at this, **as long as you give it the same information a spreadsheet expert would ask for**.

## The technique: describe the sheet, then the result

A good formula request has five parts:

1. **The app.** Excel or Google Sheets. For Excel, say whether you're on Microsoft 365 or an older version, because some functions only exist in newer ones.
2. **The layout.** Tab names, column letters, header names, and whether row 1 holds headers.
3. **A few sample rows.** Paste 3–5 rows so the AI sees the real formats. Is that date a real date or text that looks like one?
4. **The result and where it goes.** "In Summary!B2, total revenue for West in October 2026."
5. **Edge cases.** Blanks, boundary dates, ties, "what if the rep isn't in the list?"

Then always ask for two extras: **a plain-English explanation of each part**, and **a way to check the answer by hand**.

## A worked example

The Orders tab (row 1 is headers):

| A: Order ID | B: Date | C: Region | D: Rep | E: Revenue |
|---|---|---|---|---|
| 10231 | 10/02/2026 | West | J. Ruiz | 1,240.00 |
| 10232 | 10/02/2026 | East | M. Chen | 380.50 |
| 10233 | 10/05/2026 | West | A. Okafor | 2,115.00 |
| 10234 | 11/01/2026 | West | J. Ruiz | 640.00 |

**Before** (what most people type):

```text
sumifs formula for west region october
```

You'll get made-up ranges that you then have to debug.

**After:**

```text
I'm using Google Sheets. Tab "Orders" has headers in row 1:
A = Order ID, B = Date (real dates, MM/DD/YYYY), C = Region,
D = Rep, E = Revenue (numbers). Data runs to about row 5,000
and grows every week.

In cell B2 of a tab called "Summary", I want total Revenue where
Region is "West" and Date is in October 2026. It must keep working
as new rows are added.

Give me the formula, a one-line explanation of each argument,
and one way to check the answer by hand.
```

A good answer looks like this:

```text
=SUMIFS(Orders!E:E, Orders!C:C, "West",
        Orders!B:B, ">="&DATE(2026,10,1),
        Orders!B:B, "<"&DATE(2026,11,1))
```

Read the date logic: "on or after October 1 **and** before November 1." That catches every October date, even ones with a time attached, and it's why order 10234 (November 1) is excluded. On the four sample rows the answer should be 1,240 + 2,115 = **3,355**. If not, fix it before row 5,000.

Next, commission. Priya's rule: 5% of the rep's monthly total under $5,000, 8% from $5,000, and 10% from $10,000, with the rate applied to the whole amount. With a rep's total in B5:

```text
=IFS(B5>=10000, B5*0.10, B5>=5000, B5*0.08, TRUE, B5*0.05)
```

Order matters: test the highest threshold first, then use `TRUE` as the "everything else" case. Notice that "applied to the whole amount" was in the prompt. Tiered commission is often *marginal* (8% only on the part above $5,000), which needs a different formula. **The AI can't know which rule you mean unless you say it.**

Finally, a lookup: pull each rep's team from a Reps tab (A = Rep, B = Team).

```text
=XLOOKUP(D2, Reps!A:A, Reps!B:B, "Not found")
```

The fourth argument handles the edge case you named: a rep missing from the list shows "Not found" instead of an error.

## Prove it before you trust it

- **Test on rows you can add up in your head.** Filter the data to a handful of rows, total them yourself, compare.
- **Try an edge case on purpose**: a blank cell, a date exactly on the boundary, a rep missing from the lookup list.
- **Read the explanation.** If the AI's description of the formula doesn't match your rule, the formula doesn't either. Ask it to fix the logic, not just the syntax.

## Pitfalls

- **Version mismatch.** XLOOKUP and IFS aren't in older Excel versions. Say what you have; if you're unsure, ask for a version that works everywhere (INDEX/MATCH instead of XLOOKUP).
- **Separators.** In some regional settings, formulas use semicolons instead of commas. If a pasted formula errors instantly, check this first.
- **Text pretending to be numbers.** If SUMIFS returns 0, the dates or amounts may be stored as text. Ask the AI how to convert them.

## Recap

- Describe the app, the layout, sample rows, the result, and the edge cases.
- Ask for an explanation and a hand-check every time.
- Test on boundary rows before you share the sheet.

**Next:** you'll use AI to clean messy data so your formulas have something reliable to work with.
