Most machine learning code is a handful of array operations repeated many times. Once you can say what each axis of an array means, the rest gets much easier to read, and to debug.

## The problem: a loop for everything

Millrace, a fictional company that makes code review software, wants to estimate how many hours of review each customer team needs per week. Every team has a count of small, medium and large changes. A nested loop works. It's also slow on real data, and it hides the idea that every model in this course is built on: a **weighted sum**.

## The technique: rows are examples, columns are features

- A **vector** is a 1-D array: one team's numbers, or one weight per column.
- A **matrix** is a 2-D array. By convention, each row is an example and each column is a feature.
- The **shape** tells you the size of each axis. `(3, 2)` means 3 examples with 2 features each.

The `@` operator multiplies each column by its weight and adds up the results, for every row at once. The rule is that the **inner sizes must match**:

```text
(n, d) @ (d,)    -> (n,)      one number per example
(n, d) @ (d, k)  -> (n, k)    k numbers per example
```

Install NumPy with `pip install numpy`, then run this:

```python
import numpy as np

# rows: three teams. columns: small, medium, large changes per week
X = np.array([[ 3.0,  1.0, 0.0],
              [20.0,  6.0, 2.0],
              [90.0, 25.0, 8.0]])
w = np.array([0.25, 1.0, 4.0])    # review hours per change of each size

print(X.shape, w.shape)           # (3, 3) (3,)
print(X @ w)                      # [ 1.75 19.   79.5 ]

loop = [sum(x * c for x, c in zip(row, w)) for row in X]
assert np.allclose(X @ w, loop)   # same answer as the loop
```

The second team needs 20 × 0.25 + 6 × 1 + 2 × 4 = 19 hours. In this example we chose the weights by hand. In lesson 3, the computer finds them from data. That's what "training" means.

## Work down columns with axis

`axis` names the axis that **disappears**. `X.mean(axis=0)` collapses the rows and leaves one mean per column. `X.mean(axis=1)` collapses the columns and leaves one mean per row.

You'll use that to put features on the same scale, called **standardizing**:

```python
mean, std = X.mean(axis=0), X.std(axis=0)
Z = (X - mean) / std              # (3, 3) - (3,) applies to every row

print(np.allclose(Z.mean(axis=0), 0), np.allclose(Z.std(axis=0), 1))   # True True
```

Subtracting a `(3,)` array from a `(3, 3)` array works because of **broadcasting**: NumPy lines shapes up from the right and stretches any axis of size 1, or any missing axis.

## A worked example: the bug that doesn't crash

Broadcasting is also behind a classic silent bug. Suppose your predictions have shape `(3, 1)` and your targets have shape `(3,)`:

```python
y = np.array([2.0, 18.0, 80.0])
pred = (X @ w).reshape(-1, 1)     # (3, 1)

print((pred - y).shape)           # (3, 3), not (3,)
print((pred.ravel() - y).shape)   # (3,)
```

You wanted 3 errors and got 9: every prediction minus every target. Nothing crashes. The average is a real number, and it's wrong. One line stops it:

```python
pred = pred.ravel()
assert pred.shape == y.shape
```

## Vectors as directions

A vector is also an arrow. The **dot product** `a @ b` is large when two arrows are long and point the same way. Divide by both lengths and you get **cosine similarity**: 1 for the same direction, 0 for perpendicular. That's how embedding search compares two pieces of text.

## Pitfalls

- **Using `*` when you mean `@`.** `X * w` multiplies element by element and never adds up the row.
- **Mixing `(n,)` and `(n, 1)`.** Pick one for targets and predictions, and assert it.
- **Guessing the axis.** Print the shape before and after. The axis you name is the one that goes away.

## Recap

- Rows are examples, columns are features, and `X @ w` is one weighted sum per row.
- `axis=0` gives you one result per column.
- Assert shapes wherever predictions meet targets.

**Next:** you'll measure how wrong a guess is and use its slope to improve it.
