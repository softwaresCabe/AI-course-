AI can write fifty headlines in ten seconds. That's the trap: fifty headlines that all say the same thing in different words teach you nothing when you test them. In this lesson you'll use AI to write landing page and ad variants built around real hypotheses, so every test tells you something about your customers.

## The problem

Sprout & Spoon's landing page headline reads "Wholesome plant-based meals, delivered." Maya wants to test alternatives. Her first attempt gave her "Healthy plant-based meals, delivered," "Nutritious plant-based dinners, delivered" and so on. Even if one "wins," what did she learn? Nothing she can use in her next ad, email or campaign.

**Test angles, not synonyms.** An angle is a hypothesis about what your customer cares about most.

## Step 1: Write hypotheses from your research

From her persona work, Maya has three candidate motivations for the 6 p.m. Scrambler:

| Variant | Hypothesis | Angle |
|---|---|---|
| A | Parents care most about time | "Dinner done in 20 minutes" |
| B | Parents care most about kids actually eating | "Plants your kids will eat" |
| C | Parents care most about cost vs. takeout | "Family dinners from $5.50" |

Whichever wins, she learns something that improves every other channel.

## Step 2: Give the AI a message brief with real proof

A landing page above the fold has four jobs: **headline** (the promise), **subhead** (how you keep it), **proof** (why believe it), and **call to action**. Give the AI only proof you can back up.

```text
You're a direct-response copywriter. Product: Sprout & Spoon, a
plant-based meal kit for families with kids under 12.

APPROVED PROOF (use only these):
- Every recipe is stopwatch-tested by a parent; most take 20 minutes
- 4.7/5 average rating across 2,300 reviews
- Plans start at $5.50 per serving
- Skip or pause any week

Write 3 above-the-fold variants, one per angle: TIME, KIDS, COST.
For each: headline (max 30 characters), subhead (max 90 characters),
one proof line, CTA button text (max 3 words).
Rules: no health or nutrition claims, no superlatives like "best"
or "healthiest", no new statistics or testimonials.
Output as a table.
```

The approved-proof list is your most important guardrail. **AI will happily invent "Loved by 10,000 families" if you let it**, and invented claims are a legal and trust problem, not just a style issue.

## Step 3: Check the constraints yourself

Language models are unreliable at counting characters. Paste headlines into a sheet and check with a formula:

```text
=LEN(A2)
```

Maya's results:

| Angle | Headline | LEN | Subhead |
|---|---|---|---|
| TIME | Dinner done in 20 minutes | 25 | Stopwatch-tested recipes your whole family will eat. Skip any week. |
| KIDS | Plants your kids will eat | 25 | Kid-approved plant-based dinners, ready in about 20 minutes. |
| COST | Family dinners from $5.50 | 25 | Less than takeout, faster than shopping. Pause anytime. |

Then read each line against the rules. "Less than takeout" is a comparison claim. Can Sprout & Spoon back it up? If not, cut it.

## Step 4: Write matching ads

People who click an ad about kids should land on a page about kids. This is called **message match**, and it often matters as much as the copy itself. Ask the AI to write ad variants for each angle that use the same promise and words as the matching landing page. Give it the current character limits for each ad platform, since those change; check the platform's own documentation.

## Step 5: Run a fair test

AI writes the variants; the test still needs discipline:

- **Change one thing at a time.** Test the headline angle first. Don't also change the image and the button color.
- **Pick the primary metric before launch.** For Maya: trial signups per visitor, not clicks.
- **Wait for enough data.** Small samples produce random "winners." Use your testing tool's significance or confidence reading, and decide your minimum run time up front.
- **Don't peek and stop early** because one variant leads on day two.

When a winner emerges, write down the learning ("time beats cost for this audience") and feed it into your next brief.

## Pitfalls

- **Synonym tests.** "Healthy" vs. "nutritious" rarely moves anything or teaches anything.
- **Invented proof.** Every number, rating and quote must come from your approved list.
- **Regulated claims.** Health, financial and comparison claims may need legal review. When in doubt, cut it.
- **Trusting AI's character counts.** Check with LEN or a counter.

## Recap

- Each variant should test a hypothesis about what customers value.
- Give the AI an approved-proof list and hard rules; verify lengths and claims yourself.
- One change at a time, one metric chosen in advance, and enough data before you call it.

**Next:** you'll turn one blog post into ten assets without diluting the message.
