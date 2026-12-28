You have a base model, an SFT adapter and maybe a DPO adapter. Loss curves can't tell you which one to ship. A held-out test, a check for what got worse, and a rollback plan can.

## The problem: better at one thing, worse at another

Harborlight's tuned model writes excellent triage notes. Then someone uses the same endpoint to translate a customer message and gets back a triage note. Fine-tuning on a narrow task can damage other abilities, and the task metric won't show it.

## The technique: compare on equal terms

Run every candidate on the **same test set**, with the **same decoding settings**, against the strongest baseline from lesson 1:

1. **Base model + your best prompt with examples**
2. **SFT adapter**
3. **DPO adapter**

Then measure three things:

- **Task quality:** rules a script can check (all four lines present, severity is P1–P4) plus correctness against human labels.
- **Regressions:** 30–50 prompts outside the task that the endpoint must still handle, including unclear and unsafe requests.
- **Cost and speed:** latency and tokens per note under realistic load.

A small scorer covers the mechanical part:

```python
import re

FORMAT = re.compile(
    r"SEVERITY: (P[1-4])\nAREA: (billing|booking|access|other)\nSUMMARY: \S.*\nNEXT STEP: \S.*"
)

def score(outputs, labels):
    matches = [FORMAT.fullmatch(o.strip()) for o in outputs]
    valid = sum(m is not None for m in matches)
    correct = sum(m is not None and m.group(1) == y for m, y in zip(matches, labels))
    return {"format_valid": valid / len(outputs), "severity_correct": correct / len(labels)}
```

An invalid note counts as a wrong severity. That's deliberate, because your downstream system can't use it.

For "is the next step useful?", have a person compare outputs **blind**, without knowing which model wrote which.

## How sure are you?

Small test sets are noisy. A rough standard error for a pass rate `p` on `n` examples is `sqrt(p × (1 − p) / n)`:

```text
p = 0.90, n = 100  →  0.030, so roughly ±6 points at 95% confidence
p = 0.90, n = 400  →  0.015, so roughly ±3 points
```

A two-point win on 100 examples isn't evidence. Look at the individual tickets where the two models disagree, or label more.

## A worked example: Harborlight decides

Results on the test set (illustrative):

| Candidate | Format valid | Severity correct | Regression set |
|---|---|---|---|
| Base + best prompt | 83% | 78% | 47 / 50 |
| SFT | 98% | 88% | 45 / 50 |
| SFT + DPO | 97% | 88% | 38 / 50 |

DPO notes won the blind comparison slightly, but the model got worse at nearly everything outside the task. The team ships **SFT**, and sends only triage requests to it. Anything else goes to the base model.

## Ship it

You have two ways to deploy.

**Keep the adapter separate.** The base model loads once, and each request picks an adapter by name. With vLLM:

```bash
vllm serve "$BASE_MODEL" --enable-lora --lora-modules triage=out/sft/best --max-lora-rank 16
```

Requests with `"model": "triage"` use the adapter. This suits several adapters on one GPU, and rolling back is as simple as calling the base model.

**Merge it into the base.** This gives you one ordinary model that any server can load:

```python
from peft import AutoPeftModelForCausalLM
from transformers import AutoTokenizer

model = AutoPeftModelForCausalLM.from_pretrained("out/sft/best")
model.merge_and_unload().save_pretrained("out/triage-merged")
AutoTokenizer.from_pretrained("out/sft/best").save_pretrained("out/triage-merged")
```

Run your eval **again on whatever you deploy**. Merging, quantizing or a different chat template can all change outputs.

## Release checklist

- Record the base model and its exact revision, dataset version, training config, seed and eval results. Store them with the adapter.
- Send a small share of traffic first, or run in shadow mode and compare.
- Monitor the same metrics as your eval: format validity, corrections by staff, latency.
- Keep the old setup ready, and decide in advance what triggers a rollback.
- Save the corrections people make. They're your next training set, once cleaned and redacted.

## Pitfalls

- **Testing on validation data.** You used it to pick settings, so it flatters you.
- **Skipping the regression set.** Nobody notices until a user does.
- **Swapping the base model under an adapter.** The adapter is tied to the exact base it was trained on. Retrain it.
- **Shipping because you built it.** If the prompt baseline wins, ship the prompt.

## Recap

- Same test set, same settings, strongest baseline.
- Check what got worse, not only what got better.
- Version everything, roll out gradually and keep a way back.
