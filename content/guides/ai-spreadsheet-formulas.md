---
title: Get Excel and Google Sheets Formulas from AI
description: Describe your spreadsheet and let AI write the formula: lookups, SUMIFS, FILTER and fixes for errors, plus a 3-row check so you can trust the result.
course: ai-spreadsheets-data
keywords: [chatgpt excel formulas, ai for google sheets, ai formula generator, xlookup example, sumifs example]
date: 2026-12-12
---
You don't need to memorize spreadsheet functions anymore. You need to describe your spreadsheet clearly enough that an AI assistant can write the formula for you, and then check the result in about a minute. This guide shows you the four things every formula prompt needs, gives you copyable prompts for the most common jobs, and walks through a real example from blank cell to verified answer.

## Why AI formulas break

When an AI writes a broken formula, it's usually not because it doesn't know spreadsheets. It's because **it can't see your sheet.** It doesn't know which column holds the order ID, whether row 1 is a header, what your tabs are called, or whether you're in Excel or Google Sheets. So it guesses, and you get a formula pointing at column B when your data is in column D.

The two apps also differ. Most common functions work in both, but some exist in only one (Google Sheets has `QUERY`, for example, and Excel doesn't), and older Excel versions lack newer functions like `XLOOKUP` and `FILTER`. If you don't say which app you're using, the AI might hand you a function you don't have.

## The four things every formula prompt needs

1. **The app** (and version, if you know it): "Excel for Microsoft 365," "Google Sheets."
2. **The layout:** tab names, which column holds what, and whether row 1 has headers.
3. **The goal in plain English:** what should appear in the cell, including what to do when there's no match or the data is blank.
4. **Where the formula goes:** "a formula for cell E2 that I'll fill down."

Then add one more line: **"Explain the formula in one sentence."** If you can't follow the explanation, ask for a simpler version. You'll need to understand it to fix it later.

A reusable template:

```text
I'm using [Excel for Microsoft 365 / Google Sheets].
Tab "[TAB NAME]": row 1 is headers. Column A = [WHAT], column B = [WHAT],
column C = [WHAT]. Data runs to about row [NUMBER].
I want a formula for cell [CELL] that [GOAL IN PLAIN ENGLISH].
If [EDGE CASE, e.g. no match / blank], show [WHAT].
Give me the formula, then explain it in one sentence.
```

## A worked example

Jordan runs customer support operations at Northwind Outfitters. She has two tabs:

- **Orders:** column A = Order ID, column B = Customer email, column C = Amount, column D = Region
- **Returns:** column A = Order ID of every returned order

She wants column E of Orders to say "Returned" for any order that appears on the Returns tab.

**Her prompt:**

```text
I'm using Google Sheets.
Tab "Orders": row 1 is headers. Column A = Order ID, B = customer email,
C = amount, D = region. About 2,000 rows.
Tab "Returns": row 1 is headers. Column A = Order IDs of returned orders.
I want a formula for Orders!E2 that shows "Returned" if the order ID in A2
appears anywhere on the Returns tab, otherwise leaves the cell blank.
I'll fill it down. Explain it in one sentence.
```

**The answer:**

```text
=IF(COUNTIF(Returns!A:A, A2) > 0, "Returned", "")
```

*"COUNTIF counts how many times this order ID appears in column A of the Returns tab; if it's more than zero, the cell says Returned, otherwise it stays blank."*

She pastes it into E2 and fills it down. Then comes the step most people skip.

## The 3-row check (don't skip this)

Before you trust any formula, check it by hand on three rows:

1. **A row that should match.** Pick an order you *know* was returned. Does it say "Returned"?
2. **A row that shouldn't match.** Pick one you know wasn't. Is it blank?
3. **An edge case.** A blank row, a duplicate, an ID with a trailing space, or text stored as a number. Does it behave sensibly?

Jordan's third check found a problem: a handful of Order IDs on the Returns tab had a trailing space, so they didn't match. She asked a follow-up:

```text
Some Order IDs on the Returns tab have trailing spaces, so they don't
match. Adjust the formula to ignore leading and trailing spaces.
```

That's how you should use AI for formulas: **a fast first draft, a quick human check, and a targeted follow-up.** For larger fixes, cleaning the source data (for example with `TRIM`) is often better than making every formula more complex.

## Copyable prompts for common jobs

### Look up a value from another table

```text
In [APP], tab "Products" has SKU in column A and price in column C.
On tab "Orders", the SKU is in column B. Write a formula for Orders!F2 that
returns the price for that SKU, or "Not found" if the SKU isn't listed.
```

A typical answer, in apps that support `XLOOKUP` (current Excel and Google Sheets):

```text
=XLOOKUP(B2, Products!A:A, Products!C:C, "Not found")
```

If your Excel version doesn't have `XLOOKUP`, say so and ask for an `INDEX`/`MATCH` version.

### Sum with conditions

```text
Sum the amounts in column C where the region in column D is "West" and the
order date in column F is in Q1 2026 (Jan 1 to Mar 31).
```

A typical answer:

```text
=SUMIFS(C:C, D:D, "West", F:F, ">="&DATE(2026,1,1), F:F, "<"&DATE(2026,4,1))
```

Notice the date criteria are built with `DATE`. Typing dates as text inside criteria is a common source of wrong totals, because it depends on your locale.

### Filter rows into a new list

```text
On a new tab, show every row from "Orders" where the amount is over 1,000.
Keep all columns. It should update automatically when data changes.
```

A typical answer (current Excel and Google Sheets):

```text
=FILTER(Orders!A2:E2000, Orders!C2:C2000 > 1000)
```

### Pull part of a text value

```text
Column B has customer emails. Write a formula that returns just the domain
(everything after the @).
```

```text
=MID(B2, FIND("@", B2) + 1, 100)
```

### Fix an error you don't understand

```text
This formula returns #N/A in some rows: [PASTE FORMULA].
Here are 3 example rows where it fails: [PASTE ROWS, fake data is fine].
Explain the most likely causes and give me a fixed version.
```

### Explain a formula someone else wrote

```text
Explain this formula step by step in plain English, then tell me what
would break it: [PASTE FORMULA]
```

This one is underrated. Inherited spreadsheets are full of formulas nobody understands anymore.

## Privacy note

To get a formula, the AI needs your *layout*, not your *data*. Describe the columns, or paste a few rows of made-up sample data in the same format. Don't paste customer lists, salaries or financials into tools your company hasn't approved. If you want AI to analyze the actual data, use a tool and account your company has approved for it.

## Pitfalls to avoid

- **Not naming the app.** You may get functions that don't exist in your version. Always say Excel or Google Sheets.
- **Trusting a formula because it returns *something*.** A formula can run without errors and still be wrong. The 3-row check catches most of these.
- **Hard-coded values.** If the AI puts "West" or a date directly into a formula you'll reuse, ask it to reference a cell instead, so you can change the input without editing the formula.
- **Whole-column references on huge sheets.** `A:A` is convenient, but on very large workbooks bounded ranges (like `A2:A5000`) can be faster. Ask the AI for either.

## Keep going

Getting a formula by describing it is lesson 1 of [AI for Spreadsheets & Data: Analysis Without Code](/courses/ai-spreadsheets-data), and it's free. The rest of the course goes further: cleaning messy data, uploading a CSV and asking it questions, building charts your boss will actually read, verifying AI analysis, and turning it all into a repeatable weekly report. Each lesson is under 12 minutes, and you'll practice on a realistic dataset or your own.
