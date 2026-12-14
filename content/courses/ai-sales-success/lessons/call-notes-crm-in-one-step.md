Good calls are wasted if what you learned never reaches the CRM. This lesson turns rough notes or a transcript into clean CRM fields and a same-day follow-up email in about two minutes.

## The problem: pipeline reviews run on memory

At Brightline Software, the sales manager's Monday pipeline review is mostly reps saying "I think they're interested" while scrolling through old emails. The CRM fields are half empty because updating them after every call feels like admin. Forecasts miss, and nobody's sure which deals are real.

## Step 1: get the input right

You need something to work from:

- **Rough typed notes** are fine. Jot down what they said about needs, timing, budget, decision makers and next steps.
- **A transcript** from an AI note-taker or recording works too, with two conditions: follow **recording consent rules** where you and the buyer are (many places require telling people, and some require their agreement), and use a **tool your company has approved** for customer conversations.

## Step 2: the notes-to-CRM prompt

```text
From the call notes below, fill these CRM fields:
Stage | Pain points (quote buyer) | Decision makers |
Timeline | Budget signal | Competitors mentioned |
Risks | Next step + date
Use only what's in the notes. Write NOT DISCUSSED if a
field wasn't covered. Don't make the deal sound more
positive than the notes do.
Then draft a follow-up email under 120 words: recap in
their words, next step with date, anything I promised.

[NOTES OR TRANSCRIPT]
```

Two instructions matter most:

- **"Write NOT DISCUSSED"** gives the AI permission to leave gaps. Without it, it fills them with plausible guesses, and a made-up budget is worse than an empty field.
- **"Don't make the deal sound more positive"** counters AI's tendency to smooth "maybe" into "yes."

Use your CRM's **actual field names** so the output pastes straight in.

## A worked example

**Rough notes:**

> call w/ Dana (ops mgr) + Luis (IT). using spreadsheets for shift swaps, "it's chaos every Friday." 3 sites, 140 staff. Luis worried about SSO. looking at one other vendor, didn't say who. want something before summer peak. Dana needs to loop in CFO. demo w/ Luis next Thurs.

**Output:**

| Field | Value |
|---|---|
| Stage | Discovery → Demo scheduled |
| Pain points | "It's chaos every Friday" (shift swaps on spreadsheets) |
| Decision makers | Dana (Ops Manager), Luis (IT); CFO to be involved |
| Timeline | Before summer peak |
| Budget signal | NOT DISCUSSED |
| Competitors | One other vendor, unnamed |
| Risks | SSO requirement (IT); CFO approval needed |
| Next step | Technical demo with Luis, next Thursday |

**Follow-up email:**

> Hi Dana and Luis, thanks for the time today. What I heard: shift swaps across your three sites run on spreadsheets, and Fridays are "chaos," with a goal of fixing it before the summer peak. Luis, I'll come to Thursday's demo ready to walk through SSO setup in detail. Dana, I'll send a one-page summary you can share with your CFO by tomorrow. Talk Thursday!
>
> Sam

## Step 3: the one-minute check

Before pasting or sending:

1. **Did they actually say that?** Compare key fields with your notes.
2. **Is it too optimistic?** "Interested, needs CFO" shouldn't become "ready to buy."
3. **Is anything over-promised** in the email?
4. **Are dates and names right?**

Then update the CRM and send the email **the same day**. A same-day follow-up that accurately reflects the conversation shows you listened, and it gives your champion something easy to forward.

## Pitfalls

- **Recording without consent.** Check the rules and your company's policy first.
- **Letting AI guess fields.** Always allow NOT DISCUSSED.
- **Optimism creep.** Summaries that flatter the deal ruin forecasts.
- **Waiting until Friday.** Notes go stale fast. Do it right after the call.

## Recap

- Start from notes or a **consented, approved** transcript.
- Map to your **real CRM fields**, quote the buyer, and allow **NOT DISCUSSED**.
- Check in a minute, then update the CRM and send the follow-up **the same day**.
