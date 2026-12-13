Hallucination, sycophancy and long "thinking" aren't random quirks. Each traces back to a training stage, and knowing which one tells you how to prompt around it.

## The problem

Your support assistant confidently tells a customer the return window is 60 days. It's 30. Another assistant, told "I'm sure it's 60", simply agrees. In both cases the model is doing exactly what training rewarded. To fix it, you need to know what that was.

## The technique: the training pipeline, stage by stage

### 1. Pretraining: compress the internet into weights

The model learns to **predict the next token** over trillions of tokens of web pages, books, code and papers. To do that well it has to absorb grammar, facts, coding patterns and a lot of reasoning structure. The result is a **base model**, a document completer rather than an assistant. Ask a base model "What is the capital of France?" and it may continue with more quiz questions, because that's what quiz pages look like.

Data work dominates quality: extracting clean text, filtering low-quality pages, removing duplicates (which waste compute and increase memorization), removing benchmark test sets, and choosing the mix of web, code, math and languages.

**Compute rule of thumb:** training a dense transformer takes about `C ≈ 6·N·D` floating-point operations, for N parameters and D tokens (about 2ND for the forward pass, 4ND for the backward pass):

```python
N, D = 7e9, 2e12
C = 6 * N * D                      # 8.4e22 FLOPs
effective = 1e15 * 0.4             # ~1e15 FLOP/s peak accelerator at 40% utilization (rough)
print(C / effective / 3600)        # ~58,000 GPU-hours
```

Scaling-law research found loss falls predictably as parameters, data and compute grow. The "Chinchilla" result suggested roughly 20 tokens per parameter is compute-optimal for training, but many models are now trained on far more tokens, because a smaller model trained longer is cheaper to serve forever.

### 2. Supervised fine-tuning (SFT): learn the format

The base model is fine-tuned on **prompt and ideal-response pairs**, wrapped in a **chat template** with special tokens marking system, user and assistant turns. The loss usually covers only the assistant's tokens. A modest set of high-quality, diverse examples goes a long way.

**Side effect:** if demonstrations confidently state facts the model doesn't actually know, it learns the confident *style* without the knowledge. That's one root of hallucination.

### 3. Preference tuning: RLHF and DPO

- **RLHF:** people compare pairs of responses; a **reward model** learns to predict their preferences; reinforcement learning (classically PPO) pushes the model toward higher reward, with a **KL penalty** that keeps it close to the SFT model so it doesn't drift into strange text that games the reward.
- **DPO:** a mathematical shortcut that trains directly on preference pairs with a simple classification-style loss, without a separate reward model or RL loop. It's simpler and more stable, but it can't explore beyond the responses in the dataset.
- **AI feedback:** approaches like Constitutional AI use written principles and model-generated judgments to scale preference data.

**Side effects:** any proxy for "good" can be gamed. Known patterns include **sycophancy** (agreeable answers tend to win comparisons), **verbosity** and **over-refusal**.

### 4. RL with verifiable rewards: reasoning

For math, code and puzzles, answers can be **checked automatically**: does the final number match, do the unit tests pass? Reinforcement learning against those checks teaches models to produce long chains of reasoning: decomposing, checking and backtracking. This is why reasoning models spend extra "thinking" tokens and get better on hard problems as they think longer (test-time compute). **Risk:** weak verifiers can be gamed, for example by special-casing tests.

## A worked example: from training to prompts

| Behavior you see | Training root | What to do |
|---|---|---|
| Confident wrong facts | Next-token fluency; SFT rewards confident style | Put facts in context; explicitly allow "I don't know"; ask for sources |
| Agrees when the user is wrong | Preference tuning favors agreeable answers | Ground in the policy text; avoid leading questions; ask for critique |
| Long answers | Verbosity bias in preferences | State length limits and formats explicitly |
| Strong on code with tests | RL on verifiable rewards | Give it tests, tools and ways to check its work |

**Before:**

```text
The return window is 60 days, right?
```

**After:**

```text
<policy>Returns accepted within 30 days of delivery, unused, with receipt.</policy>
A customer asks whether they can return an item delivered 45 days ago.
Answer only from the policy. If the policy doesn't cover the case, say so.
```

The first prompt invites agreement and relies on memory. The second supplies the facts, removes the leading opinion and gives permission to abstain.

## Pitfalls

- **Expecting fine-tuning to add lots of facts reliably.** It's better at behavior, format and style; for knowledge, use retrieval or context.
- **Reading a confident tone as accuracy.** Tone was trained separately from truth.

## Recap

- Pretraining builds knowledge and a document completer; compute is roughly 6·N·D.
- SFT teaches the assistant format; RLHF and DPO teach preferences; RL on verifiable tasks teaches reasoning.
- Each stage leaves side effects, such as hallucination and sycophancy, that you can counter with grounding and neutral prompts.

**Next:** you'll open up inference: sampling, temperature, the KV cache and what drives your bill.
