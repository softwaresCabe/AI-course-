A fine-tuned model copies its training data, including the parts you didn't notice. Most disappointing training runs are data problems. This lesson shows you how to build a set that teaches one behavior well.

## The problem: the model learned your mess

Harborlight exported 4,000 past triage notes and trained on all of them. The new model wrote "SEVERITY: high" on some tickets and "SEVERITY: P1" on others. It signed a few notes "– Dana". Nothing was broken. Two old formats and one person's signature were in the export, and the model learned them faithfully.

## The format: prompt and completion

**Supervised fine-tuning (SFT)** shows the model an input and the exact output you want. One JSON object per line works well:

```json
{"prompt": [{"role": "system", "content": "Write a Harborlight triage note."}, {"role": "user", "content": "Ticket: Card was charged twice for slip B14. Please refund one."}], "completion": [{"role": "assistant", "content": "SEVERITY: P2\nAREA: billing\nSUMMARY: Duplicate charge for slip B14.\nNEXT STEP: Confirm both charges, refund one."}]}
```

(In the real file each record is on a single line.)

Splitting prompt from completion matters. With this shape, Hugging Face's TRL library computes the loss **only on the completion**. The model is graded on writing the note, not on predicting the customer's ticket.

The library also applies the model's **chat template**, the special tokens that mark who is speaking. Use the same template when you serve the model. A mismatch is one of the most common reasons a good model looks broken in production.

## Clean in this order

1. **Pick one target format.** Rewrite or drop anything that doesn't match it.
2. **Remove personal data and secrets.** Replace names, emails and card numbers with realistic placeholders. Models can memorize what they see.
3. **Deduplicate.** Near-identical tickets overweight one pattern and can leak into your test set.
4. **Balance the mix.** If 70% of notes are billing, the model will lean toward billing. Cap the big groups and find more of the rare ones.
5. **Include the hard cases.** Vague tickets, two issues in one, wrong department. Show what the right answer looks like, including "needs more information".
6. **Read 50 at random.** If you'd correct a note, fix it before the model learns it.

## Split before you train

Split by something real, such as customer or date, so near-copies don't land on both sides:

```python
import json, random

rows = [json.loads(line) for line in open("clean.jsonl")]
customers = sorted({r["customer_id"] for r in rows})
random.Random(7).shuffle(customers)
n = len(customers)
held_out = set(customers[: n // 5])            # 20% of customers
test_ids = set(customers[: n // 10])           # half of those are the final test

def write(name, keep):
    with open(name, "w") as f:
        for r in rows:
            if keep(r["customer_id"]):
                f.write(json.dumps({"prompt": r["prompt"], "completion": r["completion"]}) + "\n")

write("train.jsonl", lambda c: c not in held_out)
write("val.jsonl", lambda c: c in held_out and c not in test_ids)
write("test.jsonl", lambda c: c in test_ids)
```

- **Train** teaches the model.
- **Validation** helps you choose settings and spot overfitting.
- **Test** is opened once, at the end. If you tune against it, it stops being a test.

If you already have the 200 tickets from your lesson 1 baseline, those are your test set. Remove their customers from the training data.

## How much data?

There's no magic number. For a narrow format or style task, a few hundred careful examples is a sensible first run. To find out whether more would help, train on half your data, then on all of it. If validation results barely move, more of the same won't help; look for **different** examples instead.

You can use a stronger model to draft extra examples. Two rules: check that the provider's terms allow it, and have a person review them. The student copies the teacher's mistakes too.

## A worked example: Harborlight's second try

```text
Raw export                                4,000
After dropping two old formats            2,650
After removing near-duplicates            1,480
After capping billing, fixing labels      1,000
Train / validation / test             800 / 100 / 100
```

Three-quarters of the export was thrown away. The smaller set teaches one format, consistently.

## Pitfalls

- **Quantity over consistency.** Two conflicting formats teach the model to pick at random.
- **Random splits with near-duplicates.** Your test score looks great and means nothing.
- **Only easy examples.** The model never learns what to do when the ticket is unclear.
- **Real customer data left in.** Redact first; you can't un-train it later.

## Recap

- One format, one behavior, reviewed by a person.
- Use prompt and completion so loss falls only on the output.
- Split by customer or date, and keep the test set closed.

**Next:** you'll train a LoRA adapter on this dataset and read the loss curves.
