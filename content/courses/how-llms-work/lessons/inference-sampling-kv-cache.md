Every response is produced one token at a time, and each step involves a choice and a trip through GPU memory. Those two facts explain output variety, latency and most of what you pay for.

## The problem

Three puzzles from a typical week:

- The same prompt gives slightly different answers on different runs.
- The first words stream back quickly, yet a long answer still takes many seconds.
- Output tokens are priced higher than input tokens, and cached input is cheaper still.

All three come from how inference works.

## The technique: decoding, then the hardware

### Choosing the next token

At each step the model outputs **logits**, one score per vocabulary token. A decoding strategy turns them into a choice:

- **Greedy:** take the highest-scoring token. Predictable, sometimes bland or repetitive.
- **Temperature T:** sample from `softmax(logits / T)`. T < 1 sharpens the distribution; T > 1 flattens it; T → 0 approaches greedy.
- **Top-p (nucleus):** sample only from the smallest set of tokens whose probabilities sum to at least p, so the long tail of nonsense is cut off.
- **Constrained decoding:** mask tokens that would violate a grammar or JSON schema. This is how structured-output features can guarantee valid shapes.

Some hosted APIs fix or restrict sampling parameters on newer models, so check your provider's docs before relying on them. And even at temperature 0, outputs can vary slightly in production because of batching and floating-point effects on GPUs.

```python
import numpy as np

def sample(logits, temperature=1.0, top_p=1.0, rng=np.random.default_rng()):
    if temperature == 0:
        return int(np.argmax(logits))                     # greedy
    z = logits / temperature                              # <1 sharpens, >1 flattens
    probs = np.exp(z - z.max()); probs /= probs.sum()
    order = np.argsort(probs)[::-1]                       # most likely first
    keep = np.cumsum(probs[order]) - probs[order] < top_p # smallest set reaching top_p
    kept = order[keep]
    p = probs[kept] / probs[kept].sum()
    return int(rng.choice(kept, p=p))

vocab = ["Tuesday", "Monday", "soon", "tomorrow", "banana"]
logits = np.array([3.0, 2.5, 1.5, 1.0, -2.0])           # "Your bike will be ready on ..."
rng = np.random.default_rng(42)
for t in [0, 0.5, 1.0, 1.5]:
    picks = [vocab[sample(logits, t, top_p=0.9, rng=rng)] for _ in range(1000)]
    print(t, {w: picks.count(w) for w in vocab})
```

Output:

```text
0 {'Tuesday': 1000, 'Monday': 0, 'soon': 0, 'tomorrow': 0, 'banana': 0}
0.5 {'Tuesday': 721, 'Monday': 279, 'soon': 0, 'tomorrow': 0, 'banana': 0}
1.0 {'Tuesday': 547, 'Monday': 322, 'soon': 131, 'tomorrow': 0, 'banana': 0}
1.5 {'Tuesday': 433, 'Monday': 309, 'soon': 149, 'tomorrow': 109, 'banana': 0}
```

Higher temperature spreads choices out; top-p keeps "banana" at zero no matter what.

### Prefill and decode

1. **Prefill** processes the whole prompt in parallel. It's compute-heavy and largely determines **time to first token (TTFT)**.
2. **Decode** generates one token per step. Each step reads all the model's weights from GPU memory to do relatively little arithmetic, so it's **memory-bandwidth-bound**. A rough upper bound for one sequence is `memory bandwidth ÷ model size in bytes` tokens per second.

That's why long answers take time even when TTFT is fast, and why serving systems **batch** many users' decode steps together: one read of the weights serves many tokens. Techniques like continuous batching, quantization (fewer bytes per weight) and speculative decoding (a small draft model proposes tokens that the big model verifies in one pass) all attack the decode bottleneck.

### The KV cache

Each new token attends to every earlier token, so the keys and values of past tokens are stored rather than recomputed:

```python
def kv_bytes_per_token(n_layers, n_kv_heads, d_head, bytes_per_value=2):
    return 2 * n_layers * n_kv_heads * d_head * bytes_per_value   # 2 = keys and values

per_token = kv_bytes_per_token(32, 8, 128)   # 131,072 bytes = 128 KB
print(per_token * 32_000 / 1e9)              # ~4.2 GB for one 32k-token conversation
```

Without grouped-query attention (32 KV heads instead of 8), that would be four times larger. On a busy GPU, **the KV cache, not the weights, often limits how many conversations fit at once.** Long contexts are expensive in memory as well as compute.

## A worked example: reading your bill

| Cost driver | Why | Your lever |
|---|---|---|
| Output tokens | Sequential, bandwidth-bound decode | Shorter answers, sensible `max_tokens` |
| Input tokens | Parallel prefill; repeated prefixes can reuse cached state | Prompt caching, trimming context |
| Long contexts | More KV cache memory, more attention per step | Retrieval instead of pasting everything |
| Model size | More bytes read per token | Route simple tasks to smaller models |

Provider prompt caching is the API-level face of **prefix caching** in serving engines: if your request starts with exactly the same tokens as a recent one, the provider can reuse the computed state instead of redoing prefill.

## Pitfalls

- **Expecting temperature 0 to be perfectly deterministic.** Design for small variation; use constrained output where consistency matters.
- **Treating context windows as free.** Every token in context costs prefill compute and KV cache memory.
- **Raising temperature to fix wrong answers.** It changes variety, not knowledge.

## Recap

- Decoding picks tokens from logits; temperature reshapes the distribution and top-p trims the tail.
- Prefill is parallel and sets time to first token; decode is sequential and bandwidth-bound.
- The KV cache grows with context and limits concurrency, which is why long contexts and output tokens drive cost.
