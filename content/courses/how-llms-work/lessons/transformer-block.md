A modern LLM is mostly one block of code repeated dozens of times. Write that block once and model cards start making sense: layers, hidden size, heads and parameter counts all fall out of it.

## The problem

A model card says: *"d_model 4096, 32 layers, 32 heads, 8 KV heads, vocab 128k."* Is that big? What do those numbers do? Why do two models with similar sizes behave differently on long prompts? Without a picture of the architecture, these are just numbers. With one, you can estimate memory, cost and parameter count on a napkin.

## The technique: the decoder-only transformer

### The forward pass

```text
token ids            (T,)
-> embedding lookup  (T, d)       + position information
-> N blocks          (T, d)       same shape in and out
-> final norm
-> LM head           (T, vocab)   one score per vocabulary token, per position
-> softmax           next-token probabilities
```

Almost every current LLM is **decoder-only**: causal attention, trained to predict the next token. During training, every position predicts its own next token simultaneously, so a single 4,096-token sequence yields 4,095 training signals.

### Inside a pre-norm block

```text
x = x + Attention(Norm(x))    # tokens exchange information
x = x + FFN(Norm(x))          # each token transformed independently
```

Think of `x` as the **residual stream**: a running working memory for each token. Each sublayer reads a normalized copy and *adds* its result back. Attention is the only place information moves *between* positions. The feed-forward network (FFN), a two-layer MLP applied to each position separately, transforms information *within* a position; research suggests FFN layers store much of a model's factual knowledge. Normalizing each sublayer's input (**pre-norm**) trains more stably in deep stacks than the original paper's post-norm layout.

### Multi-head attention and positions

Rather than one big attention, the hidden size `d` is split into `h` heads of size `d/h`. Each head runs attention independently, so different heads can specialize, for example in previous-token patterns or long-range references. Head outputs are concatenated and projected by `W_O`. Variants like **grouped-query attention (GQA)** let several query heads share one set of keys and values, which shrinks the memory needed at inference (lesson 5).

Attention alone ignores order, so "dog bites man" and "man bites dog" would look identical. Models add **position information**: originally fixed sinusoidal or learned position vectors; today commonly **RoPE**, which rotates queries and keys so their dot product depends on relative distance.

## A worked example in NumPy

```python
import numpy as np

def softmax(x):
    e = np.exp(x - x.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)

def layer_norm(x, eps=1e-5):
    mu, var = x.mean(-1, keepdims=True), x.var(-1, keepdims=True)
    return (x - mu) / np.sqrt(var + eps)        # learned scale and shift omitted for brevity

def gelu(x):
    return 0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x**3)))

def multi_head_attention(x, p, n_heads):
    T, d = x.shape
    d_head = d // n_heads
    q, k, v = x @ p["W_q"], x @ p["W_k"], x @ p["W_v"]                # (T, d) each
    split = lambda m: m.reshape(T, n_heads, d_head).transpose(1, 0, 2)  # (h, T, d_head)
    q, k, v = split(q), split(k), split(v)
    scores = q @ k.transpose(0, 2, 1) / np.sqrt(d_head)                 # (h, T, T)
    scores = np.where(np.triu(np.ones((T, T), bool), 1), -np.inf, scores)
    heads = softmax(scores) @ v                                         # (h, T, d_head)
    return heads.transpose(1, 0, 2).reshape(T, d) @ p["W_o"]            # concat heads, project

def transformer_block(x, p, n_heads):
    x = x + multi_head_attention(layer_norm(x), p, n_heads)   # mix across tokens
    x = x + gelu(layer_norm(x) @ p["W_1"]) @ p["W_2"]         # per-token MLP
    return x

d, T, n_heads = 64, 10, 4
rng = np.random.default_rng(0)
shapes = {"W_q": (d, d), "W_k": (d, d), "W_v": (d, d), "W_o": (d, d), "W_1": (d, 4 * d), "W_2": (4 * d, d)}
p = {name: rng.normal(scale=0.02, size=s) for name, s in shapes.items()}

y = transformer_block(rng.normal(size=(T, d)), p, n_heads)
print(y.shape)                                        # (10, 64): same shape in and out
print(sum(w.size for w in p.values()), 12 * d * d)    # 49152 49152
```

## Counting parameters

- **Attention:** `W_Q, W_K, W_V, W_O`, each `d × d` → **4d²**
- **FFN** with inner size `d_ff = 4d`: two matrices → **8d²**
- **Per block:** ≈ **12d²** (biases and norm parameters are tiny by comparison)
- **Total:** ≈ `12 · N_layers · d²` + `vocab · d` for embeddings

**GPT-2 small** (d = 768, 12 layers, vocab 50,257): 12 · 12 · 768² ≈ 85M in blocks, plus about 39M for token and position embeddings, ≈ **124M**, matching the published size.

Modern models adjust the formula: GQA makes `W_K` and `W_V` smaller, gated FFNs (such as SwiGLU) use three matrices with a smaller `d_ff`, and input and output embeddings may be untied. **Mixture-of-experts** models replace the single FFN with many expert FFNs and a router that sends each token to a few of them, so total parameters can be huge while the parameters *active* per token stay modest.

## Pitfalls

- **Assuming 12d² for every model.** Check for GQA, gated FFNs and MoE before estimating.
- **Confusing total and active parameters.** For MoE models, compute per token follows active parameters; memory follows total.
- **Forgetting embeddings.** In small models with large vocabularies, embeddings can be a big share of the total.

## Recap

- A decoder-only LLM is embeddings, a stack of identical blocks, and an LM head.
- Each pre-norm block adds attention (mix across tokens) and an FFN (per token) into the residual stream.
- Parameters ≈ 12·N·d² plus embeddings, adjusted for GQA, gated FFNs and MoE.

**Next:** you'll trace how pretraining and post-training turn this architecture into the assistant you call through an API.
