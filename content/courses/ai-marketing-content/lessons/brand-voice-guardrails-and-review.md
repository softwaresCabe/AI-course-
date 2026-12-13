Once your team uses AI every day, the risk isn't one bad post. It's a slow drift: copy that sounds a little off-brand, a claim nobody approved, a "fact" that slipped through. In this lesson you'll write a brand voice guide that AI can actually follow, and set up a review workflow that catches problems without slowing everything down.

## The problem

Sprout & Spoon now has four people producing content with AI. Within a month, one ad called the meals "immune-boosting," a newsletter used "nourish" three times (a banned word), and a social post promised "ready in 10 minutes" for a 20-minute recipe. Nobody did anything wrong on purpose. **There just weren't written rules, and there wasn't a checkpoint.**

## Part 1: A voice guide AI can follow

Vague adjectives like "friendly and professional" don't help an AI or a new hire. A usable voice guide has five parts:

**1. Three voice traits, each as "this, not that," with an example.**

```text
Warm, not gushy.     Yes: "Tuesday just got easier."
                     No:  "OMG you're going to LOVE this!!!"
Practical, not preachy. Yes: "20 minutes, one pan."
                     No:  "Fuel your family's wellness journey."
Funny, not snarky.   Yes: "Picky eaters welcome. We've met yours."
                     No:  "Unlike those other boring meal kits..."
```

**2. Vocabulary.** Words you use ("dinner," "weeknight," "kid-approved") and words you never use ("nourish," "clean eating," "guilt-free," "superfood").

**3. Formatting rules.** Sentence case headlines, no more than one emoji per post, numerals for times ("20 minutes").

**4. Claims policy.** This is the guardrail that protects the company:

- **Allowed with proof on file:** prep times (stopwatch-tested), ratings (from the review platform), prices (current price list).
- **Never:** health or medical claims ("boosts immunity," "helps you lose weight"), invented testimonials or statistics, competitor comparisons without evidence.

**5. Examples.** Two pieces of on-brand copy, and one off-brand piece with the fix shown. Examples teach tone faster than rules.

Keep the guide to one or two pages. Load it into your AI tool as reusable instructions, for example in a project or custom assistant, if your workplace allows it, so nobody has to remember to paste it.

## Part 2: A review workflow that scales

Not every piece of content needs the same scrutiny. Sort it by risk:

| Risk | Examples | Review |
|---|---|---|
| Low | Social replies, organic posts with no claims | AI self-check + author's own read |
| Medium | Blog posts, newsletters, ads | AI self-check + a second person |
| High | Health or nutrition statements, pricing and promo terms, competitor comparisons, anything legal | All of the above + named approver (e.g., legal or the founder) |

The workflow for every piece:

1. **Brief:** audience, goal, approved proof.
2. **Draft** with the voice guide loaded.
3. **AI self-check** against the guide (prompt below).
4. **Human edit:** read it aloud; add specifics.
5. **Claims check:** every number and claim traced to proof on file.
6. **Approval** based on risk tier.
7. **Learn:** when something slips through, add a rule or an example to the guide.

## The self-check prompt

```text
You're the brand editor for Sprout & Spoon. Review the draft below
against our voice guide.

Return a table: Issue | Quote from draft | Rule broken | Suggested fix.
Check: banned words, voice traits, formatting rules, and EVERY claim.
For each claim, label it: APPROVED PROOF (from the list), NEEDS PROOF,
or NOT ALLOWED.
Then give a risk tier (low/medium/high) with one sentence of reasoning.
Don't rewrite the whole draft.

VOICE GUIDE: [PASTE]
APPROVED PROOF: [PASTE]
DRAFT: [PASTE]
```

Run on the problem ad from earlier, it returns:

| Issue | Quote | Rule | Fix |
|---|---|---|---|
| Health claim | "immune-boosting meals" | Claims: never | "Plant-packed dinners in 20 minutes" |
| Wrong prep time | "ready in 10 minutes" | Proof: stopwatch times | "ready in about 20 minutes" |
| Banned word | "nourish your crew" | Vocabulary | "feed your crew" |

Risk tier: **high**, because the original draft made a health claim. It goes to a named approver even after the fix.

**The AI check is a filter, not a final say.** It catches most mechanical issues fast, but it can miss subtle claims or flag harmless lines. A human still owns the publish button.

## A word on disclosure and data

Follow your company's policy, and each platform's rules, on disclosing AI use and on endorsements. Never paste customer data, unreleased plans or confidential numbers into tools your company hasn't approved.

## Pitfalls

- **A 20-page guide nobody reads.** One or two pages, with examples, gets used.
- **Reviewing everything the same way.** Low-risk content stalls; high-risk content gets rushed.
- **Never updating the guide.** Every miss is a new rule or example.

## Recap

- Voice guide: traits as "this, not that," vocabulary, formatting, a claims policy and examples.
- Sort content by risk; route high-risk claims to a named approver.
- Use an AI self-check as a fast filter, then a human makes the final call.
