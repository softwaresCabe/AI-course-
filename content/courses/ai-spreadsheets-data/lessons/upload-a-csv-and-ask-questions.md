Pivot tables are great when you already know the question. When you don't, an AI assistant that can open your file and run the numbers is like having an analyst on call. In this lesson you'll upload a CSV, make sure the AI actually read it correctly, and ask questions that get precise, checkable answers.

## The problem

Leo runs e-commerce at Harbor & Pine, an online home goods shop. He has a Q3 export, `orders_q3_2026.csv`, with 4,812 rows. His CEO wants to know "what's working" before Monday. Leo could spend a day in pivot tables, or ask an AI assistant and risk getting a confident answer built on a misread file.

There's a middle path: **treat the AI like a new analyst. Make it describe the data before it analyzes anything.**

## How these tools work (in one paragraph)

ChatGPT, Claude, Gemini and the AI features inside Excel and Google Sheets can analyze uploaded files. Behind the scenes, most of them write and run a small program to load the data and calculate, rather than "eyeballing" it. That's good news: the math is done by code, not guessed. The risk moves elsewhere, to **how the file was read and which rows were included**. Menus and limits change often, so look for an attach or upload button in a new chat.

## Step 1: Prepare the file

- **Remove what the AI doesn't need.** Customer names, emails and addresses rarely matter for "which category grew?" Delete those columns first, and follow your company's policy on which AI tools may see business data.
- **Write a two-minute data dictionary.** One line per column. For Leo:

```text
order_id: unique per order
order_date: YYYY-MM-DD
category: Bedding, Kitchen, Decor, Bath
channel: web, marketplace, wholesale
units: items in the order
gross_revenue: before discounts, USD
discount: USD off the order
returned: Y if the whole order was refunded, else N
```

## Step 2: Make it describe the data first

```text
I've attached orders_q3_2026.csv and a data dictionary below.
Before any analysis:
1. Tell me how many rows and columns you loaded.
2. List each column with its data type and number of blank values.
3. Give the min and max order_date.
4. Point out anything odd (duplicates, negative values, unexpected categories).
Don't analyze yet.
```

Then **compare its answers to what you know**: Leo's sheet has 4,812 rows and dates from July 1 to September 30. If the AI reports 4,500 rows or a date range ending in August, stop and fix that first. This one check catches most bad analyses.

## Step 3: Ask precise questions, with definitions

Vague: "How did categories do?" Precise:

```text
Define net revenue as gross_revenue minus discount, excluding orders
where returned = Y. Show net revenue by category for July, August and
September as a table, plus the % change from July to September.
Sort by % change. State any assumptions you made, and show the
filters you applied.
```

A good answer:

| Category | Jul | Aug | Sep | Jul→Sep |
|---|---|---|---|---|
| Bedding | $41,200 | $43,900 | $52,700 | +27.9% |
| Bath | $18,300 | $18,800 | $19,500 | +6.6% |
| Decor | $29,800 | $31,500 | $30,900 | +3.7% |
| Kitchen | $38,600 | $37,100 | $36,400 | −5.7% |

**Definitions are where analyses quietly go wrong.** "Revenue" could mean gross, net, or net of returns. If you don't define it, the AI picks one and may not tell you.

## Step 4: Drill down with follow-ups

Bedding is the story. Good next questions are specific and splittable:

```text
For Bedding only: split the July-to-September change into
(a) number of orders and (b) average net revenue per order.
Then show the same split by channel.
```

If the AI answers "why" questions ("Bedding grew because of the fall season"), treat that as a **hypothesis, not a finding**. The data shows *what* changed. Causes need evidence: a campaign calendar, pricing changes, stock levels.

## Step 5: Ask to see the work

Even if you don't read code, ask: "Show me the code or steps you used." Skim for filters (`returned == 'N'`), date ranges and dropped rows. Then spot-check one number yourself, for example September Bedding with a quick SUMIFS in your sheet. The next two lessons go deeper on charts and on verification.

## Pitfalls

- **Skipping the describe step.** A truncated or misparsed file produces confident, wrong answers.
- **Undefined metrics.** Always define revenue, active customer, churn, and so on.
- **Over-reading causes.** Correlation in one file isn't an explanation.
- **Uploading sensitive columns** you didn't need.

## Recap

- Strip unneeded personal data and add a short data dictionary.
- Make the AI report rows, columns, types and date range, then check them.
- Ask precise, defined questions and spot-check one number yourself.

**Next:** you'll turn findings like these into charts and headlines your boss will actually read.
