After SFT, your model writes valid notes. Some are still worse than others: vague summaries, next steps nobody can act on. It's hard to write the one perfect answer, but easy to say which of two is better. **DPO** learns from exactly that.

## The problem: valid, but not good

Here are two notes from Harborlight's tuned model for the same ticket. Both follow the format:

```text
A) NEXT STEP: Look into the issue and get back to the customer.
B) NEXT STEP: Check for two charges on slip B14 on May 3; refund the later one.
```

SFT only ever shows good examples. It never says "don't do A". Preference tuning does.

## The technique: learn from pairs

**Direct Preference Optimization** trains on triples: a prompt, a **chosen** answer and a **rejected** answer. It raises the probability of the chosen one relative to the rejected one, measured against a frozen **reference** model, which is your model before DPO started.

```text
margin = [log p(chosen)   − log p_ref(chosen)]
       − [log p(rejected) − log p_ref(rejected)]

loss = −log( sigmoid( beta × margin ) )
```

You don't need a separate reward model or a reinforcement learning loop. Two things follow from the formula:

- At the start, model and reference are the same, so the margin is 0 and the loss is `−log(0.5)`, about **0.693**. If your first logged loss is far from that, check your setup.
- **`beta`** controls how strongly the model is held near the reference. Lower beta lets it move further. 0.1 is a common starting point.

## Build pairs that teach one thing

```json
{"prompt": [{"role": "user", "content": "Ticket: Charged twice for slip B14 on May 3."}], "chosen": [{"role": "assistant", "content": "SEVERITY: P2\nAREA: billing\nSUMMARY: Duplicate charge for slip B14 on May 3.\nNEXT STEP: Confirm both charges; refund the later one."}], "rejected": [{"role": "assistant", "content": "SEVERITY: P2\nAREA: billing\nSUMMARY: Billing issue.\nNEXT STEP: Look into it."}]}
```

1. **Sample two or more answers from your SFT model** for each training ticket, with some temperature so they differ. Its own mistakes are the most useful rejected answers.
2. **Have someone who knows the work pick the better one**, using a one-line rule such as "a teammate could act on the next step without asking a question."
3. **Skip ties.** Forced choices are noise.
4. **Match everything except the quality you're teaching.** If chosen answers are always longer, you're teaching "longer".

That last point catches many teams. Check it with a few lines:

```python
import json
rows = [json.loads(l) for l in open("pairs.jsonl")]
longer = sum(len(r["chosen"][0]["content"]) > len(r["rejected"][0]["content"]) for r in rows)
print(f"chosen is longer in {longer / len(rows):.0%} of pairs")
```

If that prints 90%, add pairs where the shorter answer wins.

## The training script

Continue from the SFT adapter:

```python
from datasets import load_dataset
from peft import AutoPeftModelForCausalLM
from transformers import AutoTokenizer
from trl import DPOConfig, DPOTrainer

SFT = "out/sft/best"
model = AutoPeftModelForCausalLM.from_pretrained(SFT, is_trainable=True)
tokenizer = AutoTokenizer.from_pretrained(SFT)

pairs = load_dataset("json", data_files={"train": "pairs.jsonl", "val": "pairs_val.jsonl"})

trainer = DPOTrainer(
    model=model,
    processing_class=tokenizer,
    train_dataset=pairs["train"],
    eval_dataset=pairs["val"],
    args=DPOConfig(
        output_dir="out/dpo",
        beta=0.1,
        learning_rate=5e-6,
        num_train_epochs=1,
        per_device_train_batch_size=2,
        gradient_accumulation_steps=8,
        eval_strategy="epoch",
        report_to="none",
        seed=7,
    ),
)
trainer.train()
trainer.save_model("out/dpo/best")
```

You don't pass a reference model. Given a trainable adapter, recent versions of TRL keep a frozen copy of its starting point and use that. The learning rate is much lower than for SFT, because you're nudging a model that already works.

## A worked example: reading the metrics

| Metric | Healthy sign | Warning sign |
|---|---|---|
| `rewards/accuracies` | Rises well above 0.5 on validation pairs | Near 1.0 within a few steps: the pairs are too easy |
| `rewards/margins` | Grows steadily | Grows on training pairs only |
| Real outputs | Better next steps, same format | Longer notes, broken format, repeated phrases |

Harborlight's first run reached high pair accuracy, but notes grew by half and 6% lost a required line (illustrative numbers). The chosen answers had nearly always been longer. They rebalanced the pairs and ran it again.

## Pitfalls

- **Using DPO to fix a format SFT never learned.** Fix the SFT data first.
- **Style leaks.** Length, bullets and politeness are easy for the model to latch onto.
- **Too many steps.** The model drifts from the reference and quality falls while the metrics still rise.
- **One rater's taste.** Have two people label 50 pairs. If they often disagree, sharpen the rule.

## Recap

- DPO learns from "this one is better than that one", relative to a frozen reference.
- Good pairs differ only in the quality you're teaching.
- Pair accuracy isn't the goal. Better outputs on your eval are.

**Next:** you'll put base, SFT and DPO side by side and decide what ships.
