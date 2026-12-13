Email doesn't take hours because replies are hard to write. It takes hours because everything arrives in one undifferentiated pile, and every reply starts from a blank box. This lesson fixes both: triage first, then draft from your own decisions.

## The problem: answering in the order things arrived

Elena is an account manager at Summit Print Co., a commercial printer. On Monday she opens 63 unread emails and starts at the top: a supplier newsletter, an internal survey, a "quick question" from finance. By 10:15 she still hasn't seen the email from her biggest client asking for revised proofs by noon.

Nothing about that was a writing problem. It was a **sorting** problem, and sorting is something AI can help with in about a minute.

## Step 1: triage into four buckets

| Bucket | What goes here |
|---|---|
| **Reply today** | Urgent, or someone is blocked waiting on you |
| **Delegate** | Someone else should handle it; forward with a line of context |
| **Read later** | Useful, not urgent |
| **Archive** | Everything else |

Copy the sender, subject and the first line or two of each email into the prompt. Previews are usually enough, and they expose less than full threads.

```text
Sort these emails into REPLY TODAY, DELEGATE, READ LATER or ARCHIVE.
I'm an account manager at a commercial printer. Urgent means a client
deadline in the next 48 hours, or a colleague blocked waiting on me.
For REPLY TODAY items, extract the ask and any deadline.
Format: a table with Sender | Subject | Bucket | Ask | Deadline.

[pasted previews]
```

The most important line is **your definition of urgent**. Without it, the AI guesses, and newsletters with "Act now!" in the subject end up at the top. Review the table: you know things it doesn't, like which internal sender always needs a fast answer.

Many email apps now have built-in AI features for sorting and summarizing. The same principles apply: tell it what matters to you, then check its choices.

## Step 2: draft replies from your decisions

The rule for every reply: **you decide what to say; AI handles the wording.** Elena's client email asks for revised proofs, a call this week and a 15% discount. Her prompt:

```text
Draft a reply to the client email below.
What I want to say:
- Revised proofs by 4pm today, not noon (press check runs until 2pm)
- Yes to a call: Thursday 2pm or Friday 10am
- No discount, but we'll include a free hard-copy proof set
Match the tone and length of this sample of my writing:
"Thanks, Jordan. Proofs are on their way, so give me a shout if
anything looks off. Happy to jump on a call if it's quicker."
Under 120 words. Don't add promises or details I haven't given.

[pasted client email]
```

The writing sample does a lot of work: it signals short sentences, first names and a relaxed-but-professional tone. In the next lesson you'll turn it into a full style guide.

The line "don't add promises or details I haven't given" matters too. Left alone, an eager draft might offer a "priority rush at no extra charge" that Elena never agreed to.

## Step 3: the final read

Before you hit send, check three things:

1. **Facts** match your bullets: times, dates, numbers.
2. **No new promises** have crept in.
3. **It sounds like you.** Cut anything you'd never say ("I hope this email finds you well").

## Privacy

Email is full of client names, prices and personal details. Use an AI tool your company has approved for work email, and if you're unsure, redact: replace names with roles and remove account numbers and pricing. Describing the situation is often enough to get a good draft.

## Pitfalls

- **No definition of urgent.** The AI's priorities aren't yours unless you say so.
- **Letting AI decide.** "Reply to this" invites it to make commitments on your behalf.
- **Pasting whole threads by default.** Previews are usually enough for triage.
- **Skipping the final read.** The fastest reply is worthless if it promises the wrong date.

## Recap

- Triage first with four buckets and your own definition of urgent.
- Draft replies from your bullets, with a short sample of your writing for voice.
- Check facts, promises and voice before every send.

**Next:** you'll turn samples of your writing into a style guide, so every AI draft sounds like you.
