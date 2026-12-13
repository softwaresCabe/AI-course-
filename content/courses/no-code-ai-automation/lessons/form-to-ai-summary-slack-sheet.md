Forms collect structured fields and messy free text side by side, and the free text is where the useful information hides. In this lesson you'll build a workflow that reads every submission, extracts clean fields, scores it against your criteria, logs it in a sheet and tells your team in Slack.

## The problem

Lumen Coffee Roasters' wholesale application form gets about 15 submissions a week. The structured fields (name, email, city) are easy. The rest isn't:

> "We're a 40-seat café opening in March. Currently use a local roaster but they've been inconsistent. We go through about 20 kg a week, maybe more in summer. Two espresso machines, and we'd love to add filter."

Someone has to read that, decide whether it's a good fit, copy it into the leads sheet and tell sales. It's six minutes per form, and good leads wait days.

## The technique: extract, score, log, notify

1. **Trigger:** new form response (Google Forms, Typeform, Tally, Jotform or whatever your automation tool connects to).
2. **AI step:** extract clean fields and score fit against **written criteria**, returning JSON.
3. **Sheet step:** add one row with the raw answers *and* the AI fields, plus a Status column.
4. **Slack step:** post a short summary to a channel; mention a sales rep for top leads.

Two rules make the AI step trustworthy:

- **Use a fixed schema.** List exact keys and types. Numbers should be numbers, so your sheet can sort and total them. Most tools let you define output fields in the AI step itself, or parse the JSON in a step right after; look for options named something like "structured output", "output fields" or "parse JSON."
- **Null, not guesses.** Tell the model that if a value isn't stated, it returns `null`. Without that line, models tend to fill gaps with plausible-sounding numbers, and an invented "15 kg a week" looks exactly like a real one in your sheet.

## A worked example: Lumen's lead intake

**Fit criteria**, agreed with the sales lead:

- At least 10 kg of coffee a week
- Inside the delivery area (Portland metro, Salem, Vancouver WA)
- Has an espresso program

**The AI step prompt:**

```text
You review wholesale applications for Lumen Coffee Roasters.

Fit criteria:
1. Uses at least 10 kg of coffee per week
2. Located in Portland metro, Salem or Vancouver WA
3. Has an espresso program
Score "A" if all three are met, "B" if two are met, "C" if one or none.
If a criterion can't be judged from the answers, treat it as not met
and mention it in red_flags.

Application:
Café name: {{cafe_name}}
City: {{city}}
Weekly volume: {{volume_text}}
About the café: {{about_text}}

Return only JSON:
{"cafe_name": "", "city": "", "weekly_kg": number or null,
 "opening_date": "" or null, "fit": "A" | "B" | "C",
 "fit_reason": "max 25 words", "red_flags": [],
 "next_step": "one action for the sales team"}

If a value is not stated, use null. Do not guess or infer numbers.
```

**Output for the café above:**

```json
{"cafe_name": "Ember & Oak", "city": "Portland", "weekly_kg": 20,
 "opening_date": "March", "fit": "A",
 "fit_reason": "About 20 kg/week, in Portland, two espresso machines.",
 "red_flags": ["Not open yet; volume is an estimate"],
 "next_step": "Book a tasting before their March opening."}
```

**The sheet row** holds the timestamp, every raw answer, every AI field and `Status = New`. Sales owns the Status column (New, Contacted, Tasting booked, Won, Lost). The workflow only ever writes "New."

**The Slack message:**

```text
New wholesale lead (A): Ember & Oak, Portland, ~20 kg/week
Why: About 20 kg/week, in Portland, two espresso machines.
Watch out: Not open yet; volume is an estimate
Next: Book a tasting before their March opening.
@Priya (sales lead)  |  Sheet: [row link]
```

A branch after the AI step adds the @mention only when `fit = "A"`. B and C leads still get logged and posted, just without the ping.

## Test with three fake submissions

Submit a strong application, a weak one and one with a key detail missing (no volume at all). Then check:

- Did each create exactly one row?
- Do the scores follow the criteria?
- Is `weekly_kg` **null** for the one with no volume, rather than an invented number?
- Would a salesperson reading the Slack post know what to do next?

On privacy: form answers flow through your form tool, your automation tool and your AI provider. Only map the fields the AI actually needs (it doesn't need phone numbers to score fit), and use company-approved accounts.

## Pitfalls

- **"Is this lead good?"** Asking for judgment without criteria gives inconsistent scores. When sales disagrees with a score, change the written criteria, then retest.
- **Overwriting the source.** Never replace the original answers with the AI's cleaned version. Keep both, side by side.
- **Text where numbers belong.** "About 20 kg" in a number column breaks sorting and totals.
- **Notification noise.** If every lead pings someone, people mute the channel. Mention people only for the cases that need action.

## Recap

- **Extract to a fixed schema** with real types, and require `null` instead of guesses.
- **Score against written criteria** so results are consistent and explainable.
- **Log raw and AI fields together**, and give humans their own Status column.

**Next:** you'll make your workflows reliable with human checkpoints, output checks, error alerts and a cost estimate.
