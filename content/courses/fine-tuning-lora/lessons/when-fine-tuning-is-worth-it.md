Fine-tuning is the most expensive way to fix a problem you could have fixed with a better prompt. It's also the right tool for a narrow set of jobs. This lesson gives you a test that separates the two before you spend a day on training.

## The problem: "let's just fine-tune it"

Harborlight makes booking software for marinas. Its support team wants every incoming ticket turned into a four-line triage note in a strict house format. The current prompt gets the format right about 80% of the time. Someone says "let's fine-tune it." Someone else says "fine-tune it on our help docs too, so it knows the product."

One of those ideas might be good. The other almost certainly isn't.

## The technique: match the failure to the fix

Fine-tuning changes how a model **behaves**: format, tone, labels, and which details it pays attention to. It's an unreliable way to store **facts**, especially facts that change. So start from the failure, not the tool:

| What's going wrong | Try first | Why |
|---|---|---|
| Instructions are vague or missing | Prompting | Minutes to test, no infrastructure |
| It needs your documents or current data | RAG or a tool call | Facts stay fresh and can be cited |
| Output must be valid JSON | Structured outputs | The schema is enforced for you |
| It drifts from a style that's hard to describe but easy to show | Fine-tuning | Hundreds of examples beat a page of rules |
| The prompt is long and volume is huge | Fine-tuning a small model | Behavior moves from the prompt into the weights |

These combine well. A fine-tuned model can still use retrieval for its facts.

## The four-question test

Fine-tune only when you can answer yes to all four:

1. **Is it a behavior problem, not a knowledge problem?**
2. **Have you tried a strong prompt with 5–10 good examples** and measured the result?
3. **Can you collect at least a few hundred examples** of the exact output you want, with the rights to use them?
4. **Do you have an eval** that will tell you whether the tuned model is better?

The fourth question is where most projects should stop and do some work. Without an eval, you'll finish training and have nothing but a feeling.

## A worked example: Harborlight's baseline

The team wrote a proper baseline prompt: the format spec plus eight real examples. Then they ran it on 200 tickets that people had already triaged, using the small open model they can host themselves.

```text
Setup                              Format valid   Severity correct
Short prompt, no examples               61%            70%
Format spec + 8 examples                83%            78%
Same prompt, large hosted model         98%            91%
```

*(Illustrative numbers. Yours will differ, which is why you measure.)*

Read that table carefully. If Harborlight can use the large hosted model, **the project is over**: prompting solved it. They have a reason not to, because contracts require tickets to stay on their own servers. The small model needs to get better at a stable, narrow behavior, and they have thousands of past notes. That's a real case for fine-tuning.

Now the bar is explicit: the tuned small model must beat **83% and 78%** on those same 200 tickets.

The idea of training on help docs is dropped. Product answers change with every release, so they belong in retrieval.

## Count the whole cost

The training run is often the cheap part. Budget for:

- **Data:** collecting, cleaning and reviewing examples. This is usually most of the work.
- **Evaluation:** a held-out test set and someone to judge the unclear cases.
- **Serving:** a GPU that costs money while it's idle.
- **Upkeep:** retraining when the format changes, or when you move to a newer base model.

## Pitfalls

- **Fine-tuning to teach facts.** The model learns to sound like your docs and still gets details wrong.
- **Comparing against a weak prompt.** The tuned model looks great only because the baseline was lazy.
- **Starting without a held-out set.** You can't build a fair one after you've trained on everything.
- **Ignoring licenses and privacy.** Check the base model's license, and check that you're allowed to train on the data. Models can memorize and repeat training text.

## Recap

- Fine-tune for behavior; use retrieval or tools for facts.
- Beat a strong prompt with examples, not a lazy one.
- No eval, no fine-tune: write down the number to beat first.

**Next:** you'll turn raw examples into a clean dataset that teaches the right thing.
