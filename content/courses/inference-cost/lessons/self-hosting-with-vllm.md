Self-hosting an open model can be cheaper than an API, or much more expensive. The difference comes down to traffic shape, quality on your tasks and the cost of running GPUs.

## The problem: "we'd save so much hosting it ourselves"

An engineer at Lumen benchmarked an open model on a rented GPU, saw impressive tokens per second, and estimated a 60% saving on the ticket classifier. The estimate assumed the GPU was busy 24 hours a day and that the open model was as accurate as the current one. Neither was checked.

## What vLLM gives you

vLLM is a widely used open-source inference server:

- An **OpenAI-compatible HTTP API**, so many clients only need a base URL change.
- **Continuous batching**, which packs many concurrent requests onto the GPU instead of handling them one at a time.
- Efficient **KV-cache memory management**, plus optional reuse of shared prompt prefixes.

## Serve a model

```bash
pip install vllm
vllm serve [OPEN_MODEL_ID] \
  --max-model-len 8192 \
  --gpu-memory-utilization 0.90
```

```bash
curl http://localhost:8000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{"model":"[OPEN_MODEL_ID]","messages":[{"role":"user","content":"Classify: I was charged twice"}]}'
```

- Choose a model whose weights fit your GPU memory with room left for the cache, and whose licence fits your use.
- Set the context length to what you need; longer contexts use more memory.
- Flags evolve, so check the vLLM docs for your version.

## Benchmark what matters

1. **Replay real prompts** at production-like concurrency, not a single toy prompt.
2. Record **throughput** (tokens/second), **time to first token** and **p95 latency**.
3. Run the **same quality eval** you used for routing. Compare by slice.

## The break-even math

```text
Self-hosted monthly = GPU $/hour × hours running (idle included)
                    + storage and networking
                    + engineering and on-call time
API monthly         = measured tokens × current prices
                      (after caching, routing and batching)
```

Self-hosting tends to win with **steady, high volume**, **strict data-residency or isolation needs**, or a **small specialized model** that does one task well. Spiky or modest volume usually favors an API, because idle GPU hours still cost money.

## Worked example

Lumen redid the analysis properly:

| | API (after caching and cascade) | Self-hosted |
|---|---|---|
| Accuracy on 200-ticket eval | 96.3% | 93.1% (weak on billing) |
| p95 latency | 0.9s | 0.5s |
| Monthly cost | baseline | GPU 24/7 plus about 10 ops hours/month: roughly equal |

With the earlier optimizations already applied, the API was no more expensive and more accurate. Decision: **no-go for now**, revisit if ticket volume triples or if a fine-tuned small model closes the billing gap.

## Pitfalls

- **Peak throughput as the cost basis.** Real traffic has idle hours.
- **Skipping the quality eval.** A cheaper wrong answer isn't a saving.
- **Forgetting people.** Upgrades, monitoring and on-call are real costs.
- **Comparing against the unoptimized API bill.** Apply caching, routing and batching first.

## Recap

- vLLM serves open models fast through continuous batching and an OpenAI-compatible API.
- Benchmark with real prompts, real concurrency and your own quality eval.
- Compare total monthly cost, idle time and operations included, against the optimized API bill, and write down what would flip the decision.
