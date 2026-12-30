It's easy to get a great score and a useless model. This lesson covers the two most common ways that happens: the wrong metric, and a test set that isn't really a test.

## The problem: 98% accurate, zero value

Millrace wants to warn teams before a risky deploy. In its history, 20 of every 1,000 deploys caused an incident. Someone ships a "model" that never warns anybody. It's right 980 times out of 1,000, so it's **98% accurate**. It also catches no incidents at all.

## The technique: count the four outcomes

Every yes-or-no prediction ends up in one of four boxes:

| | Incident happened | No incident |
|---|---|---|
| **Warned** | True positive | False positive (false alarm) |
| **Stayed quiet** | False negative (missed it) | True negative |

Two numbers come from those boxes:

- **Precision:** of the deploys we warned about, how many were really bad? `TP / (TP + FP)`
- **Recall:** of the bad deploys, how many did we warn about? `TP / (TP + FN)`

```python
import numpy as np

def report(y, flagged):
    tp = np.sum(flagged & (y == 1))
    fp = np.sum(flagged & (y == 0))
    fn = np.sum(~flagged & (y == 1))
    accuracy = np.mean(flagged == (y == 1))
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    return [round(float(v), 3) for v in (accuracy, precision, recall)]

y = np.zeros(1000, dtype=int)
y[:20] = 1                         # 20 incidents in 1,000 deploys

never = np.zeros(1000, dtype=bool)
model = np.zeros(1000, dtype=bool)
model[:15] = True                  # warns on 15 of the 20 incidents
model[20:55] = True                # and on 35 deploys that were fine

print("never warn", report(y, never))   # [0.98, 0.0, 0.0]
print("model     ", report(y, model))   # [0.96, 0.3, 0.75]
```

The useful model has **lower** accuracy. It catches 75% of incidents, and 30% of its warnings are real. Is that good? It depends on the costs.

## Let costs choose the threshold

Most classifiers output a score between 0 and 1, and you choose the **threshold** where a score becomes a warning. Lower it and you catch more incidents with more false alarms. Raise it and you get the opposite.

So put a price on each mistake. If a false alarm costs 10 minutes of checking and a missed incident costs 5 hours, you can afford up to 30 false alarms per incident caught. If every warning wakes someone at 3 a.m., you can't. **Pick the threshold on validation data, using those costs.**

## A worked example: the winner that wasn't

Here's the second trap. We'll create 200 "models" that are pure coin flips and pick the best one:

```python
rng = np.random.default_rng(1)
val, test = rng.integers(0, 2, 100), rng.integers(0, 2, 100)
flips = rng.integers(0, 2, (200, 200))       # 200 models, 200 random answers each

scores = (flips[:, :100] == val).mean(axis=1)
best = scores.argmax()
print("best on validation", scores[best])                         # 0.62
print("same one on test  ", (flips[best, 100:] == test).mean())   # 0.46
```

The "best" coin scored 62%, then fell to 46% on new data. Nothing was learned. **Try enough options and one will look good by luck.** That's why you need three sets:

- **Train** fits the weights.
- **Validation** chooses between options: features, thresholds, settings.
- **Test** is opened once, at the end, to report the number.

## Look for leaks

A **leak** is information in your data that you won't have when the prediction is made. Ask two questions:

1. **Would I know this value at prediction time?** A "minutes of downtime" column predicts incidents perfectly, because it's filled in after them.
2. **Could near-copies sit on both sides of the split?** If one customer's deploys are in both train and test, the model can recognize the customer. Split by customer. If you're predicting the future, train on older data and test on newer data.

If a result looks too good, look for a leak before you celebrate.

## Small numbers are shaky

Our recall of 75% comes from 15 out of 20 incidents. With so few, the true value could plausibly be anywhere from about 55% to 94%. Report the counts next to the percentage, and don't call a 3-point difference a win.

## Pitfalls

- **Accuracy on rare events.** Always compare with "predict the common answer every time".
- **Tuning on the test set.** Each peek turns it into another validation set.
- **One average for everyone.** Check the groups that matter, such as new customers or small teams.

## Recap

- Use precision and recall when one outcome is rare, and let costs set the threshold.
- Choose on validation, and report on test once.
- When a score looks too good, hunt for a leak.

**Next:** you'll build a small neural network with nothing but NumPy.
