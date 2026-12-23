You don't need a cluster to fine-tune a small open model. LoRA trains a tiny set of extra weights and leaves the original model untouched, so a single GPU is often enough. In this lesson you'll run one and learn to read what it tells you.

## The problem: full fine-tuning is heavy

Updating every weight in a model means storing gradients and optimizer state for all of them, plus a full copy of the model for every experiment. For a narrow behavior change, that's far more than you need.

## The technique: train a small adapter

**LoRA** (low-rank adaptation) freezes the original weight matrix `W` and learns a correction built from two thin matrices:

```text
W_new = W + (alpha / r) × B × A

W: d_out × d_in   (frozen)
A: r × d_in       (trained)
B: d_out × r      (trained, starts at zero)
```

`B` starts at zero, so training begins exactly at the original model. The trainable parameters per layer are `r × (d_in + d_out)`. For a 2,048 × 2,048 layer with rank 16:

```text
full layer:  2,048 × 2,048        = 4,194,304
LoRA:        16 × (2,048 + 2,048) =    65,536   (about 1.6%)
```

The result is an **adapter**, a small file you load on top of the base model.

## The training script

Install the libraries, and check that your GPU build of PyTorch works first:

```bash
pip install trl peft datasets transformers
```

```python
import os
from datasets import load_dataset
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

BASE = os.environ["BASE_MODEL"]  # e.g. a small instruct model from the Hugging Face Hub

data = load_dataset("json", data_files={"train": "train.jsonl", "val": "val.jsonl"})

trainer = SFTTrainer(
    model=BASE,
    train_dataset=data["train"],
    eval_dataset=data["val"],
    peft_config=LoraConfig(
        r=16,
        lora_alpha=32,
        lora_dropout=0.05,
        target_modules="all-linear",
        task_type="CAUSAL_LM",
    ),
    args=SFTConfig(
        output_dir="out/sft",
        num_train_epochs=3,
        per_device_train_batch_size=4,
        gradient_accumulation_steps=4,
        learning_rate=2e-4,
        max_length=1024,
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        report_to="none",
        seed=7,
    ),
)
trainer.train()
trainer.save_model("out/sft/best")
```

TRL trains in `bf16` precision by default. If your GPU doesn't support it, the run stops with a clear error; set `bf16=False, fp16=True`. These libraries change often. Pin the versions that work for you, and check the TRL docs if an argument is rejected.

## What the settings do

| Setting | Reasonable start | Raise it when |
|---|---|---|
| `r` (rank) | 8–16 | Training loss stays high and data is good |
| `lora_alpha` | 1–2 × `r` | Rarely; it scales the adapter's effect |
| `learning_rate` | 1e-4 to 2e-4 | Loss falls very slowly |
| `num_train_epochs` | 1–3 | Validation loss is still falling |
| `max_length` | Longer than your longest example | Examples are being cut off |

**`max_length` deserves a check.** Longer examples are truncated without stopping the run, and the part that gets cut is usually the end: your completion. Count tokens before you train.

**Out of memory?** In order: lower the batch size and raise gradient accumulation to match, shorten `max_length`, pick a smaller model, or use **QLoRA**, which loads the frozen base model in 4-bit and trains the adapter on top.

## A worked example: reading the run

Harborlight has 800 training examples. The effective batch is 4 × 4 = 16, so one epoch is 50 steps and three epochs is 150. Their log looked like this (illustrative):

```text
epoch   train loss   val loss
  1        0.62        0.58
  2        0.41        0.49
  3        0.27        0.55
```

Validation loss improved, then got worse while training loss kept falling. That's **overfitting**: epoch 3 is memorizing. `load_best_model_at_end` keeps the epoch 2 checkpoint.

Loss is only a smoke alarm, though. Generate notes for 20 validation tickets and read them. A slightly higher loss with correct severities beats a lower one without.

## Start tiny

Before the real run, train on 20 examples for many epochs. The model should memorize them almost perfectly. If it can't, something is wrong with your data format, template or learning rate, and you've found out in minutes.

## Pitfalls

- **Changing five settings at once.** Change one, keep the seed, write down the result.
- **Trusting training loss.** It falls even when the model is getting worse on new inputs.
- **Truncated completions.** The model learns to stop in the middle of a note.
- **Not recording the base model version.** An adapter only works with the exact base it was trained on.

## Recap

- LoRA trains `r × (d_in + d_out)` weights per layer and leaves the base frozen.
- Overfit 20 examples first, then do the real run.
- Choose the checkpoint by validation results, then read real outputs.

**Next:** you'll use preference pairs and DPO to fix what SFT can't.
