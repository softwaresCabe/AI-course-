Every analysis dies the same way: duplicate customers, dates in four formats, and a "Region" column that says West, west, W and WEST. In this lesson you'll use AI to write a cleaning plan and the formulas to carry it out, so the data you analyze is data you can trust.

## The problem

Dani manages bookings at Brightline Yoga. She exported workshop signups from three sources into one sheet and needs a clean list by Friday. Here's a slice:

```text
Name,Email,Phone,Signup Date,Plan
  maria lopez ,Maria.Lopez@Gmail.com ,(415) 555-0132,03/02/2026,Monthly
DEVON PARK,devon.park@outlook.com,415.555.0199,2026-03-04,monthly
Maria Lopez,maria.lopez@gmail.com,4155550132,"Mar 2, 2026",Monthly
aisha khan,aisha@khanstudio.co,N/A,3/5/26,ANNUAL
Tom O'Neil,tom.oneil@fastmail.com,415-555-0110,,Monthly
```

Five rows, at least eight problems: stray spaces, inconsistent capitals, three phone formats, a "N/A", four date formats, a missing date, and Maria twice.

## Two ways to clean with AI

**Route A: AI writes the formulas, your sheet does the cleaning.** You describe the mess and the rules; the AI gives you formulas for helper columns. This is repeatable next month, auditable (every change is visible), and it scales to 50,000 rows.

**Route B: AI cleans the table directly.** You paste or upload the data and get a clean table back. It's fast for a small one-off list, but the AI can silently change, merge or drop rows, and you've just shared every row with a tool.

**Default to Route A.** Use Route B only for small, non-sensitive lists, and verify the result.

## Step 1: Write the rules before the formulas

Ask the AI to help you write a cleaning spec first. It's much easier to agree on rules than to debug formulas.

```text
I'm cleaning a signup list in Google Sheets. Columns: A Name, B Email,
C Phone, D Signup Date, E Plan. Here are 5 sample rows: [PASTE].

Act as a careful data analyst. List every data-quality problem you see,
then propose one cleaning rule per column. Flag anything ambiguous
(for example, dates that could be read two ways) as a question for me
instead of guessing.
```

A good response will ask you one critical question: **is 03/02/2026 March 2 or February 3?** That's exactly the kind of ambiguity you want surfaced, not silently decided. (Dani's sources are US-based, so it's March 2.)

## Step 2: Get helper-column formulas

Once the rules are agreed, ask for one formula per helper column, starting in row 2. Typical results for Sheets:

| New column | Formula | What it does |
|---|---|---|
| F Name | `=PROPER(TRIM(A2))` | Removes stray spaces, fixes capitals |
| G Email | `=LOWER(TRIM(B2))` | Emails compare reliably in lowercase |
| H Phone | `=REGEXREPLACE(C2&"", "[^0-9]", "")` | Keeps digits only; "N/A" becomes blank |
| I Date | `=IF(ISNUMBER(D2), D2, IFERROR(DATEVALUE(D2), "CHECK"))` | Keeps real dates, converts text dates, flags the rest |
| J Plan | `=PROPER(TRIM(E2))` | "monthly" and "ANNUAL" become Monthly and Annual |
| K Dup? | `=IF(COUNTIF($G$2:G2, G2)>1, "Duplicate", "")` | Marks the second and later copies of an email |

Two details worth noticing. The `&""` in the phone formula turns a number into text so REGEXREPLACE doesn't complain. And the duplicate check uses a growing range (`$G$2:G2`), so the *first* occurrence stays unmarked. In Excel, ask for equivalents; depending on your version, the phone step may use nested SUBSTITUTE instead of REGEXREPLACE.

**Notice what the date formula does with failures: it flags them as CHECK instead of guessing.** A visible "CHECK" costs you ten seconds. A wrong date costs you a wrong report.

## Step 3: Verify the clean-up

- **Count rows before and after.** Cleaning should never change the row count until you deliberately delete duplicates.
- **Count the flags.** `=COUNTIF(I:I, "CHECK")` tells you how many dates need a human.
- **Spot-check five rows** against the original, including the weirdest ones.
- **Watch for "helpful" damage.** PROPER turns "McDonald" into "Mcdonald". Decide whether that matters for your use.

## Keep personal data safe

Names, emails and phone numbers are personal data. Route A has a quiet advantage here: **the AI only needs a few sample rows to write formulas, and those can be made up.** Replace real people with realistic fakes that keep the same messy formats. If you must upload real records, use the AI tool your company has approved for that data.

## Pitfalls

- Letting the AI pick a date format for ambiguous dates. Always tell it the source format.
- Deleting duplicates before deciding which copy to keep (the newest? the one with a phone number?).
- Cleaning the original column in place. Keep raw data untouched and clean in helper columns.

## Recap

- Agree on cleaning rules first, then ask for one formula per helper column.
- Flag what can't be cleaned automatically instead of guessing.
- Check row counts and spot-check rows before you use the data.

**Next:** you'll upload a CSV to an AI assistant and ask it real business questions.
