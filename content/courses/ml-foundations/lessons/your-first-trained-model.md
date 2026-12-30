You have the two pieces: a weighted sum and a loop that improves it. Now you'll put them together to train a linear regression model from scratch, and check whether it's any good.

## The problem: "how long will my review take?"

Millrace's customers keep asking how long a code review will take. The team has 400 past reviews with the number of files changed, whether the change included tests, and the hours until it was approved. They want a prediction for the next one.

## The technique: five steps, in order

1. **Split** the data. Hold back some examples that training never touches.
2. **Scale** the features, using numbers computed from the training rows only.
3. **Train** with gradient descent.
4. **Compare** with a baseline that needs no model.
5. **Read** the weights and ask whether they make sense.

The order matters. If you scale before you split, information about the held-back rows leaks into training.

## A worked example, end to end

The data here is synthetic. We make it ourselves, so we know the true pattern: 2 hours, plus half an hour per file, minus 3 hours if there are tests, plus noise.

```python
import numpy as np

rng = np.random.default_rng(7)
n = 400
files = rng.uniform(1, 40, n)
tests = rng.integers(0, 2, n)                # 1 if the change includes tests
hours = 2.0 + 0.5 * files - 3.0 * tests + rng.normal(0, 2.0, n)

X = np.column_stack([files, tests])
order = rng.permutation(n)
train, test = order[:320], order[320:]       # 1. split

mean, std = X[train].mean(axis=0), X[train].std(axis=0)
Z = (X - mean) / std                         # 2. scale with train statistics only

w, b, lr = np.zeros(2), 0.0, 0.1             # 3. train
for step in range(201):
    error = Z[train] @ w + b - hours[train]
    if step % 50 == 0:
        print(step, round(np.mean(error ** 2), 2))
    w -= lr * 2 * Z[train].T @ error / len(train)
    b -= lr * 2 * error.mean()

def mae(pred):
    return np.abs(pred - hours[test]).mean()

guess = np.full(len(test), hours[train].mean())
print("model    ", round(mae(Z[test] @ w + b), 2))    # 4. compare
print("baseline ", round(mae(guess), 2))
print("per file ", round(w[0] / std[0], 2))           # 5. read
print("has tests", round(w[1] / std[1], 2))
```

Expected output:

```text
0 157.77
50 3.73
100 3.73
150 3.73
200 3.73
model     1.51
baseline  5.41
per file  0.52
has tests -3.0
```

Three things to notice:

- **`b` is the bias**, a starting value added to every prediction. Without it, the model couldn't learn the average.
- **The loss stops at 3.73, not 0.** The noise we added has a variance of 4, so an error around that size is as good as it gets. No amount of extra training removes noise.
- **The model is off by 1.5 hours on average. Always guessing the mean is off by 5.4.** That comparison is the result. "1.5 hours" alone means little.

We measured the baseline with **mean absolute error (MAE)** because it's in hours, a unit your users understand. Training still uses squared error, which has a smooth slope.

## Read the weights

Dividing each weight by its column's standard deviation turns it back into real units: about half an hour more per file, and three hours less with tests. Those match the pattern we built in.

With real data, be careful how you say that. The model found that reviews with tests go **along with** shorter waits. It hasn't shown that adding tests **causes** them. Perhaps the most experienced engineers write the tests.

## Why scaling matters

Remove the scaling and use the same learning rate, and the loss goes from 158 to about 1.8 million in one step. File counts are much bigger numbers than 0 or 1, so their slope is much steeper, and no single learning rate suits both. Scaling makes the bowl round.

## Pitfalls

- **No baseline.** You can't tell a useful model from an expensive average.
- **Scaling with all the data.** Use training statistics everywhere, including in production.
- **Predicting far outside the data.** The model never saw a 500-file change, and its answer there is a guess.

## Recap

- Split, scale, train, compare, read.
- A result only means something next to a baseline.
- Weights describe patterns in the data, not causes.

**Next:** you'll see how a model with 98% accuracy can be completely useless.
