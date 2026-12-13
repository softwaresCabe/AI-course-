The most dangerous AI answer isn't the obviously wrong one. It's the one that's specific, confident and wrong, and it ends up in your slide deck with your name on it.

## The problem: the study that doesn't exist

Lena handles marketing at Fernway Coffee Roasters. She asks an AI for a few statistics for a blog post on coffee habits among hybrid workers. Back comes: *"According to a 2021 Stanford study, remote workers drink 23% more coffee than office workers."* It's specific, it's cited and it's perfect for her headline.

She searches for the study and can't find it. There may be research on the topic, but not that study with that number. This is a **hallucination**: plausible, detailed output that isn't true. It happens because AI generates likely-sounding text; a made-up citation looks a lot like a real one.

## Where hallucinations hide

They cluster in predictable places. Be alert whenever an answer includes:

- **Numbers:** statistics, percentages, prices, dates, especially oddly precise ones.
- **Sources:** citations, quotes, study names, links.
- **Specifics:** people's names and titles, product features, case names, niche technical details.
- **Anything recent or regulated:** news, laws, regulations, policies.

Assistants that search the web and show their sources tend to do better on facts, but they can still misread, misquote or overstate a source. Treat the source link as the start of your check, not the end.

## The traffic-light check

Not everything deserves the same scrutiny. Sort the output first:

| Light | What it covers | What to do |
|---|---|---|
| Green | Brainstorms, rewrites, drafts you'll edit heavily | A quick read for sense |
| Amber | Facts you'll repeat to colleagues | Verify the key claims |
| Red | Anything public, legal, financial, medical or about a real person | Verify every claim against a primary source |

Lena's blog post is public, so it's **red**.

## Four fast ways to verify

1. **Open the source.** Does it exist? Does it say *exactly* that, for that year and that group of people?
2. **Search the specific claim.** Search "remote workers 23% more coffee," not "coffee and remote work."
3. **Ask where the weak spots are.** "Which claims in your answer are you least confident about, and why?" It's an imperfect self-assessment, but it's a useful map.
4. **Check against your own data.** Your sales report, the original PDF, your CRM.

What *doesn't* count: asking "Are you sure?" The usual reply is a confident yes, or a brand-new guess.

## Prevent them in the prompt

Lena's improved prompt:

```text
I'm writing a blog post for a specialty coffee company about coffee
habits among hybrid workers. Suggest 5 angles for the post.
For any statistic you mention:
- Only include it if you can name the specific source and year
- If you're not confident it's accurate, say so
- Mark every factual claim I should verify with [CHECK]
Don't invent studies, quotes or links.
```

This doesn't make the AI infallible, but it shifts it from *guessing* to *flagging*, and the flags tell you exactly where to spend your checking time. Even better, when you have the source material, paste it in and tell the AI to use only that.

Lena ends up building the post around Fernway's own customer survey (real data she owns) and one industry statistic she verified on the original publisher's site.

## Pitfalls

- **Trusting a link because it looks real.** Click it. Links can be broken, irrelevant or invented.
- **Verifying with the same AI.** A second answer from the same chat isn't an independent source.
- **Checking the easy claims and skipping the hard ones.** Start with the number in your headline.
- **Over-correcting.** Green-light tasks don't need fact-checking; save your effort for amber and red.

## Recap

- Hallucinations cluster around numbers, sources, specifics and anything recent.
- Use the traffic light to decide how much to verify.
- Verify against the actual source or your own data, never the AI's reassurance.

**Next:** you'll learn what information should never go into an AI tool, and how to redact a task so you can still get help.
