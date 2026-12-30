Training sounds mysterious, but it's a short loop: measure how wrong you are, find which way is downhill, take a small step, repeat. In this lesson you'll write that loop and break it on purpose.

## The problem: too many knobs to guess

In the last lesson we picked review-hour weights by hand. With three weights you could try a few combinations. With three thousand you can't. You need a rule that says, for every weight, **which direction to move and how strongly**.

## The technique: loss, gradient, step

- The **loss** is one number that says how wrong the model is. Lower is better.
- The **gradient** is the slope of the loss for each weight. A positive slope means increasing that weight makes the loss worse.
- The **learning rate** scales the step.

The update is one line: `w = w - learning_rate * gradient`. The minus sign is the point, because the gradient points uphill and you want to go down.

Start with a loss you can picture, a bowl with its lowest point at 3:

```python
def grad(w):                      # slope of (w - 3)**2 + 1
    return 2 * (w - 3)

w, lr = 0.0, 0.1
for step in range(25):
    w -= lr * grad(w)
print(round(w, 3))                # 2.989
```

At `w = 0` the slope is -6, so the first step moves `w` up by 0.6. As it gets close to 3, the slope shrinks and so do the steps.

## A worked example: four learning rates

Here's the same loop, 25 steps, with only the learning rate changed:

| Learning rate | First steps | After 25 steps | What happened |
|---|---|---|---|
| 0.01 | 0.06, 0.119, 0.176 | 1.19 | Right direction, too slow |
| 0.1 | 0.6, 1.08, 1.464 | 2.989 | Almost there |
| 1.0 | 6.0, 0.0, 6.0 | 6.0 | Bounces forever |
| 1.1 | 6.6, -1.32, 8.184 | 289.189 | Blows up |

**A rising or `nan` loss usually means the learning rate is too high.** Divide it by 10 and try again. If the loss falls smoothly but slowly, try multiplying by 3.

## From one weight to many

For a weighted sum scored with **mean squared error**, the gradient has a compact form: `2 / n * X.T @ (X @ w - y)`. Read it from right to left. Get the error for each example, then ask each feature how much it lined up with those errors. The result has one slope per weight, the same shape as `w`.

You don't have to trust that formula, or any gradient you write. Check it by nudging each weight a little and measuring what happens to the loss:

```python
import numpy as np

def numeric_grad(f, w, eps=1e-5):
    g = np.zeros_like(w)
    for i in range(w.size):
        nudge = np.zeros_like(w)
        nudge[i] = eps
        g[i] = (f(w + nudge) - f(w - nudge)) / (2 * eps)
    return g

rng = np.random.default_rng(0)
X = rng.normal(size=(50, 3))
y = X @ np.array([2.0, -1.0, 0.5])          # the weights we hope to recover

def mse(w):
    return np.mean((X @ w - y) ** 2)

def mse_grad(w):
    return 2 / len(y) * X.T @ (X @ w - y)

w = np.zeros(3)
print(np.allclose(mse_grad(w), numeric_grad(mse, w), atol=1e-6))   # True

for step in range(200):
    w -= 0.1 * mse_grad(w)
print(w.round(3))                            # [ 2.  -1.   0.5]
```

The loop started at zero and recovered the three hidden weights. This works perfectly because the data has no noise. Real data does, and that's the next lesson.

The numeric version is slow, since it runs the loss twice per weight. Use it as a **test**, never for training. Libraries such as PyTorch work out exact gradients for you, but the loop around them looks just like this one.

## What about big datasets?

Computing the gradient on every row for every step gets expensive. **Mini-batch** training uses a small random sample for each step, for example 64 rows. Each step is noisier but far cheaper, so you can take many more of them.

## Pitfalls

- **Adding the gradient instead of subtracting it.** The loss climbs from the first step.
- **Changing the learning rate and the data together.** Change one thing at a time.
- **Stopping when the loss "looks low".** Low compared to what? Lesson 3 gives you a baseline.

## Recap

- Loss measures wrongness, and the gradient points uphill, so subtract it.
- The learning rate is the first setting to check when training misbehaves.
- Test hand-written gradients against a numeric check.

**Next:** you'll train a real model on noisy data and prove it beats a simple guess.
