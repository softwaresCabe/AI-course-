Ask an AI "which option should we pick?" and you'll get a confident answer, often the one you already seemed to prefer. In this lesson you'll use AI to structure a fair comparison, stress-test it, and write a decision memo that shows its reasoning, so the people deciding can disagree with the logic instead of arguing about opinions.

## The problem

Cobalt Logistics needs route-planning software. The options: RouteRight, Waypoint, or keep planning routes in spreadsheets. Dana has demo notes, two price quotes and a gut feeling for RouteRight. When she asked an AI, "Isn't RouteRight the best choice for us?", it agreed enthusiastically.

That's a known weakness: **AI models tend to go along with the framing you give them.** Ask a leading question, get your own opinion back with better grammar.

## Step 1: Frame the decision

Write down, before comparing anything:

- **The decision:** which route-planning approach to use for the next 2 years.
- **Who decides, and by when:** the COO, by the end of the month.
- **Constraints:** budget cap, must work with our transport management system (TMS), rollout before peak season.
- **The options, including doing nothing:** staying with spreadsheets is a real option and deserves a fair score.

## Step 2: Set criteria and weights before scoring

Choose criteria and weights **before** you look closely at the options. Otherwise it's tempting to pick the criteria that make your favorite win. AI is useful here as a checklist:

```text
We're choosing route-planning software for a 60-van regional
delivery company. Our draft criteria: cost, ease of rollout,
integration with our TMS, vendor support. What important criteria
might we be missing? Don't evaluate any vendors yet.
```

It might suggest data export (avoiding lock-in) or driver app usability. Dana adds what fits, then sets the weights: cost 30%, ease of rollout 25%, TMS integration 25%, support 20%.

## Step 3: Score with evidence, calculate in a sheet

Paste your demo notes, quotes and reference calls, and ask the AI to draft a score from 1 to 5 for each option on each criterion, **with a one-line reason and the source of that reason.** Then review every score yourself. You were in the demos; it wasn't.

Do the math in a spreadsheet, not in the chat. With weights in B2:E2 (as decimals) and an option's scores in B3:E3:

```text
=SUMPRODUCT($B$2:$E$2, B3:E3)
```

| Option | Cost (30%) | Rollout (25%) | TMS (25%) | Support (20%) | Weighted |
|---|---|---|---|---|---|
| RouteRight | 3 | 4 | 5 | 4 | **3.95** |
| Waypoint | 5 | 3 | 3 | 3 | 3.60 |
| Spreadsheets | 5 | 5 | 1 | 2 | 3.40 |

## Step 4: Stress-test the answer

A score is only as good as its assumptions. Three quick tests:

**Sensitivity.** Change the weights and see whether the winner changes. If cost were 45% and TMS integration only 10%, the scores become Spreadsheets 4.00, Waypoint 3.90 and RouteRight 3.65. **The recommendation depends almost entirely on how much integration matters.** That's the real question for the COO, and now the memo can say so.

**Devil's advocate.** Ask the AI to argue against the leading option:

```text
Make the strongest honest case AGAINST choosing RouteRight, using
only the notes provided. What would we regret in 12 months?
```

**Pre-mortem.** "It's a year from now and this decision failed. List the five most likely reasons." This surfaces rollout and adoption risks that scoring tables miss.

## Step 5: Write the memo

```text
Write a one-page decision memo using only the material above:
1. Decision needed (one sentence, with deadline)
2. Recommendation and the main reason
3. Options considered, including staying with spreadsheets
4. Comparison table with weights
5. Key risks and mitigations
6. What would change our mind
7. Next steps with owners
```

The "what would change our mind" section is what makes a memo honest. Dana's reads: "If RouteRight can't confirm TMS integration in a live test before signing, Waypoint becomes the better choice."

## Pitfalls

- **Leading questions.** Ask neutrally, and keep your preference out of the prompt.
- **Weights chosen after scoring.** Set them first, and show them in the memo.
- **Math in the chat.** Calculate in a spreadsheet you can check.
- **Forgetting the do-nothing option.** It's often stronger than it looks.

## Recap

- Frame the decision and set weighted criteria before scoring.
- Score with evidence, calculate in a sheet, and test how sensitive the result is to the weights.
- Write a memo with the recommendation, risks and what would change your mind.

**Next:** you'll prep for any meeting in 10 minutes using everything you've learned.
