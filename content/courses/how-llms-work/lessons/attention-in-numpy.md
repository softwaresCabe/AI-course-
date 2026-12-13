Attention is the one idea you need to understand transformers. It's less mysterious than its reputation: a soft dictionary lookup that fits in about fifteen lines of NumPy.

## The problem

Read: "The bike was returned late because **it** had a flat tire." You know "it" is the bike. A model has to work that out from vectors. Each token needs a way to look at the other tokens and pull in whatever is relevant to it.

Older recurrent networks read text one token at a time and squeezed everything seen so far into one fixed-size state vector. That made long-range links fragile and training slow, because step 100 had to wait for step 99. **Attention lets every token look at every other token directly, in parallel.**

## The technique: queries, keys and values

Think of a Python dict. `prices["helmet"]` returns exactly one value whose key matches exactly. Attention is a **soft, differentiable** version:

- Each token emits a **query**: what it's looking for.
- Each token emits a **key**: what it offers to match against.
- Each token emits a **value**: the content it passes along.

Every query is compared with every key. Instead of returning one exact match, attention returns a **weighted blend of all the values**, where the weights reflect how well each key matched.

The formula:

```text
Attention(Q, K, V) = softmax( Q Kᵀ / √d_k ) V
```

- `Q`, `K`, `V` are learned linear projections of the same input `X` (that's what makes it *self*-attention).
- `Q Kᵀ` is a `(T, T)` matrix of match scores: row *i* says how well token *i*'s query matches every key.
- Dividing by `√d_k` stops dot products from growing with the dimension. Without it, softmax saturates into near one-hot weights and gradients vanish.
- Softmax turns each row into weights that sum to 1; multiplying by `V` mixes the values.

### The causal mask

A language model predicts the next token, so token *i* must not see tokens after *i*; otherwise the answer is sitting in the input. Set scores above the diagonal to −∞ before the softmax, and those weights become exactly 0. A useful side effect: one forward pass trains every position at once, each predicting its own next token.

## A worked example in NumPy

```python
import numpy as np

def softmax(x, axis=-1):
    x = x - x.max(axis=axis, keepdims=True)   # numerical stability
    e = np.exp(x)
    return e / e.sum(axis=axis, keepdims=True)

def attention(Q, K, V, causal=True):
    d_k = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(d_k)            # (T, T): every query vs every key
    if causal:
        T = scores.shape[0]
        mask = np.triu(np.ones((T, T), dtype=bool), k=1)   # True above the diagonal = future
        scores = np.where(mask, -np.inf, scores)
    weights = softmax(scores)                  # each row sums to 1
    return weights @ V, weights

rng = np.random.default_rng(0)
T, d_model, d_k = 4, 8, 4                      # 4 tokens, e.g. "the bike was returned"
X = rng.normal(size=(T, d_model))              # token embeddings (plus position information)
W_q, W_k, W_v = (rng.normal(size=(d_model, d_k)) for _ in range(3))

out, w = attention(X @ W_q, X @ W_k, X @ W_v)
print(out.shape)
print(np.round(w, 2))
print(w.sum(axis=1))
```

Output:

```text
(4, 4)
[[1.   0.   0.   0.  ]
 [0.97 0.03 0.   0.  ]
 [0.92 0.   0.08 0.  ]
 [0.01 0.25 0.08 0.66]]
[1. 1. 1. 1.]
```

Read the weights row by row. The first token can only attend to itself. The last token spreads its attention over earlier tokens and itself. Everything above the diagonal is zero: no peeking. With random weights the pattern is meaningless; in a trained model, rows like "it" would put most of their weight on "bike".

## Why long context is expensive

The score matrix is `T × T`. Double the context and you **quadruple** the scores, in every head of every layer: `O(T²·d)` compute and, naively, `O(T²)` memory. That's the core reason long prompts cost more and why serving engines care so much about attention kernels. **FlashAttention** computes the exact same result in tiles that fit in fast on-chip memory, never storing the full matrix, which makes it much faster and memory-light without changing the math.

Researchers also explore alternatives that scale better with length, such as state-space models and linear-attention hybrids, but standard attention remains the default in today's leading LLMs as far as is publicly known.

## Pitfalls

- **Forgetting the scale.** Without `√d_k`, large dimensions give near one-hot attention. Try it in the exercise.
- **Masking after the softmax.** Zeroing weights after softmax leaves rows that no longer sum to 1. Mask the *scores* with −∞ first.
- **Unstable softmax.** Subtract the row max before `exp`, or large scores overflow.
- **Thinking weights are fixed.** The projection matrices are learned and fixed; the attention weights are recomputed for every input.

## Recap

- Attention is a soft lookup: queries match keys, and values are blended by the resulting weights.
- `softmax(QKᵀ/√d_k)V`, with a causal mask, is the whole mechanism.
- The `T × T` score matrix makes cost grow quadratically with context length.

**Next:** you'll wrap attention into a full transformer block and learn to count a model's parameters.
