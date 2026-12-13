Asking AI to write from scratch gets you something competent and generic. Asking it to edit *your* draft gets you something that sounds like you on your best day. This lesson makes AI your editor.

## The problem: the 240-word update nobody finishes

Tom is a project coordinator at Bayline Logistics. Every Friday he emails a status update to the warehouse leads, and it reads like this:

> Hi all, so just wanted to give a quick update on where things are at with the new scanner rollout. As most of you know we've been working on getting the new handheld scanners out to all three sites and there have been a few hiccups along the way, mostly to do with the Wi-Fi coverage in the back of the Eastfield building which has been causing some dropouts. IT have been looking at it and they think they can get an extra access point installed by next Wednesday hopefully. In the meantime Northgate and Riverside are fully live which is great news. One thing I do need from everyone is for the shift leads to complete the 20-minute training module by Friday the 14th because otherwise we can't switch off the old system...

The most important line, the training deadline, is buried at the end. Most readers never get there.

## The technique: four passes

Good editors work in passes. You can ask AI for any of them:

1. **Structure:** main point and the ask first.
2. **Cut:** same meaning, fewer words.
3. **Clarity:** plain words, active voice, no sentence that needs a second read.
4. **Tone:** right for this reader.

Most emails mainly need passes 1 and 2.

## The edit prompt

```text
Edit my draft below.
- Put the main point and any ask in the first two sentences
- Cut length by about 40% without losing any facts
- Replace jargon and vague phrases with plain words
- Keep my phrasing where it already works
- Don't add new claims, facts or promises
Return the edited version, then a short list of the main changes and why.

[draft]
```

Three details make this work:

- **A specific target.** "Tighten this" gets timid results; "cut by about 40%" gets a real edit.
- **No new claims.** Editors, human or AI, sometimes "improve" a draft by adding confident details. Forbid it.
- **A change list.** It lets you review each edit, and it quietly teaches you to write tighter next time.

If you have the style guide from Lesson 2, paste it above the prompt.

## A worked example

Tom's edited update:

> **Action needed:** shift leads, please finish the 20-minute scanner training by Friday the 14th. We can't switch off the old system until everyone has.
>
> Rollout status:
> - Northgate and Riverside: fully live.
> - Eastfield: Wi-Fi dropouts at the back of the building. IT plans to add an access point by next Wednesday.
>
> Thanks, Tom

From roughly 240 words to under 60, with every fact intact. The change list explains: moved the deadline to the top, converted site status to bullets, cut "so just wanted to give a quick update" and other throat-clearing.

## Review, don't just accept

Compare the edited version with yours before sending:

- **Facts:** did any number, date or name change? (Check "next Wednesday" didn't become "Wednesday.")
- **Firmness:** did "please finish by Friday" become "if possible, try to finish"? AI editors love hedging. Undo it.
- **Voice:** did a phrase that was distinctly yours get flattened? Put it back.

Tom notices the edit dropped "hopefully" from the IT timeline. That word mattered, since IT hadn't committed, so he changes it to "IT plans to," which keeps the uncertainty honest.

## Pitfalls

- **Skipping your own draft.** You lose the thinking that makes the message yours.
- **Vague asks.** "Make it better" gets a rewrite, not an edit.
- **Accepting silent changes.** Always ask for the change list and read it.
- **Over-editing.** If an email is already clear and short, send it.

## Recap

- Write a fast, rough draft yourself; use AI for structure, cutting and clarity.
- Give a specific cut target, forbid new claims and ask for a change list.
- Review every edit for facts, firmness and voice.

**Next:** you'll scale this up to reports and documents with an outline, draft and polish workflow.
