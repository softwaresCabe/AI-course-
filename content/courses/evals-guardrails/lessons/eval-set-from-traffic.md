The best eval cases aren't invented at a whiteboard. They come from what real users sent and what your system actually did. In this lesson you'll sample real traffic, read it, name the failures and turn them into a test set.

## The problem: you don't know your failure modes yet

Kettle & Co's team brainstormed test cases: rude customers, long emails, other languages. All passed. Meanwhile real failures looked nothing like that: replies quoting the wrong return window for subscription orders, and replies ignoring a second question buried at the end of an email. **Error analysis**, reading real outputs and counting failure types, is the highest-leverage hour you'll spend on an AI feature.

## Step 1: sample real traces

If you log requests and responses (lesson 5 sets this up), sample them. Oversample signals of trouble, like thumbs-down or escalations, but keep a random slice so you see normal traffic too:

```sql
(SELECT id, input, output, 'flagged' AS bucket
   FROM llm_traces
  WHERE feature = 'refund-reply' AND feedback = -1
    AND created_at > now() - interval '30 days'
  ORDER BY random() LIMIT 30)
UNION ALL
(SELECT id, input, output, 'random' AS bucket
   FROM llm_traces
  WHERE feature = 'refund-reply' AND feedback IS DISTINCT FROM -1
    AND created_at > now() - interval '30 days'
  ORDER BY random() LIMIT 70);
```

No logs yet? Write 30–50 realistic inputs by hand, covering common requests, edge cases and a few hostile ones, and run them through your feature.

Before anything leaves production, **scrub personal data**: names, emails, addresses, order numbers that map to real people.

## Step 2: read and take notes

Open a spreadsheet with columns `id | input | output | pass? | note`. Read every row. For failures, write a short free-text note of what went wrong, in your own words. Don't build categories yet; let them emerge. One person who knows the domain beats a committee here.

Budget about an hour per 100 traces. It feels slow. It's the fastest way to learn what's actually broken.

## Step 3: cluster notes into a failure taxonomy

Group similar notes, name each group, and count:

| Failure category | Count (of 100) | Example |
|---|---|---|
| Wrong policy for subscription orders | 9 | Quoted 30-day window; subscriptions have 14 |
| Missed a second question | 7 | Answered refund, ignored address change |
| Promised refund on opened item | 4 | "We'll refund you in full" for opened grinder |
| Too long for mobile | 4 | 300+ words |
| Tone too stiff | 2 | Read like a legal notice |

Now you know where to spend effort: fix the top two first. The counts also become your **before** numbers.

## Step 4: turn categories into cases

For each category, write cases with a clear pass condition. Use the real failing inputs, plus variations:

```json
{"id":"sub-14d-window-01","category":"subscription_policy","input":{"email":"Can I return this month's beans? Arrived 10 days ago.","order":{"type":"subscription","daysSinceDelivery":10,"opened":false}},"expect":{"mustInclude":["14 days"],"mustNotInclude":["30 days"]}}
{"id":"two-questions-03","category":"missed_question","input":{"email":"Refund for the cracked mug please. Also, can you ship future orders to my office?","order":{"type":"one_time","daysSinceDelivery":3,"opened":true}},"expect":{"mustInclude":["address"]}}
```

Add **synthetic edge cases** where traffic is thin: day 29 vs day 31, items opened but defective, a refund request in Spanish. Ask an LLM to brainstorm variations, then review every one yourself before it enters the suite.

## Step 5: split, version, refresh

- **Dev set** (about 70%): run constantly, tune against it.
- **Held-out set** (about 30%): run before releases only, so you notice overfitting.
- **Version the file** in git next to the prompt. A case changes only with a reason in the commit.
- **Refresh monthly**: sample new traffic, look for new failure types, add cases.

## Pitfalls

- **Inventing categories before reading.** You'll miss the failures you didn't imagine.
- **Only sampling complaints.** You need a random slice to estimate real-world rates.
- **Leaking PII into eval files.** They end up in repos, CI logs and vendor tools.
- **A suite that never grows.** New features and users bring new failure modes.

## Recap

- Sample real traffic, oversampling trouble but keeping a random slice.
- Read, note, cluster and count failures before writing any test.
- Turn each category into cases with clear pass conditions, and keep a held-out split.

**Next:** you'll grade those cases with code and with an LLM judge you can trust.
