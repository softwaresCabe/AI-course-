A neural network is the model you already built, stacked twice with a bend in the middle. In this lesson you'll write one in NumPy, including the part that people find scary: backpropagation.

## The problem: a straight line can't do it

Millrace watches two signals for each server, traffic and memory, both scaled from -1 to 1. A server is healthy when both are near the middle and unhealthy when either drifts too far. On a chart, the healthy servers form a **circle**.

A linear model draws one straight line. No straight line separates the inside of a circle from the outside. Trained on this data, a linear classifier does no better than always answering "unhealthy".

## The technique: two layers and a bend

```text
h = relu(X @ W1 + b1)       hidden layer: 16 weighted sums, negatives set to 0
p = sigmoid(h @ W2 + b2)    output: one probability between 0 and 1
```

**ReLU** keeps positive numbers and turns negatives into zero. That bend is essential. Without it, two layers collapse into one, because a weighted sum of weighted sums is just another weighted sum. With it, each hidden unit contributes one fold, and 16 folds can wrap around a circle.

**Backpropagation** is the chain rule, applied from the output back to the input. Compute the error at the output, pass it back through `W2`, zero it wherever ReLU was off, and you have the error at the hidden layer. Each weight's gradient is then **the layer's input times the layer's error**.

## A worked example: the whole network

```python
import numpy as np

rng = np.random.default_rng(3)

def servers(n):
    X = rng.uniform(-1, 1, (n, 2))                        # traffic, memory
    healthy = np.sum(X ** 2, axis=1) < 0.5
    return X, healthy.astype(float).reshape(-1, 1)

X, y = servers(600)
X_test, y_test = servers(300)

W1, b1 = rng.normal(0, 1, (2, 16)), np.zeros(16)
W2, b2 = rng.normal(0, 0.1, (16, 1)), np.zeros(1)

def forward(X):
    h = np.maximum(0, X @ W1 + b1)                        # (n, 16)
    p = 1 / (1 + np.exp(-(h @ W2 + b2)))                  # (n, 1)
    return h, p

def loss():
    p = np.clip(forward(X)[1], 1e-9, 1 - 1e-9)
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

def backward():
    h, p = forward(X)
    d2 = (p - y) / len(X)                                 # error at the output
    d1 = (d2 @ W2.T) * (h > 0)                            # error at the hidden layer
    return X.T @ d1, d1.sum(axis=0), h.T @ d2, d2.sum(axis=0)

# Check one gradient before training (lesson 2)
eps, analytic = 1e-6, backward()[0][0, 0]
W1[0, 0] += eps; up = loss()
W1[0, 0] -= 2 * eps; down = loss()
W1[0, 0] += eps
print("gradient ok", bool(abs(analytic - (up - down) / (2 * eps)) < 1e-6))

for step in range(3001):
    if step % 1000 == 0:
        print(step, round(float(loss()), 3))
    for param, g in zip((W1, b1, W2, b2), backward()):
        param -= 1.0 * g                                  # updates in place

accuracy = np.mean((forward(X_test)[1] > 0.5) == (y_test == 1))
print("network ", round(float(accuracy), 3))
print("baseline", round(float(max(y_test.mean(), 1 - y_test.mean())), 3))
```

Expected output (the last digit may differ slightly on your machine):

```text
gradient ok True
0 0.645
1000 0.05
2000 0.036
3000 0.03
network  0.99
baseline 0.657
```

The network gets 99% of unseen servers right. The baseline, always answering "unhealthy", gets 66%. Accuracy is a fair metric here because the classes aren't badly lopsided, and we show the baseline anyway.

The loss is **cross-entropy**. It punishes confident wrong answers hard. Paired with a sigmoid, it gives the simple output error you see in the code: prediction minus target.

## Count what you trained

`W1` has 2 × 16 = 32 weights and `b1` has 16. `W2` has 16 and `b2` has 1. That's **65 parameters**. Large language models have billions, and they use other layer types too, but they're trained with this same loop: forward, loss, backward, step.

In real projects you'll use a library such as PyTorch, which works out the backward pass for you and runs on a GPU. When training goes wrong there, what you did here tells you where to look.

## Pitfalls

- **Starting all weights at zero.** Every hidden unit gets the same gradient and stays identical. Start `W1` with random values.
- **Forgetting the nonlinearity.** The network trains without errors and never beats a straight line.
- **Reaching for a network first.** On small tables of data, try a linear or tree-based model before this one.

## Recap

- A layer is a weighted sum plus a bend.
- Backpropagation passes the error backward, one layer at a time.
- Check a gradient, compare with a baseline and test on unseen data.
