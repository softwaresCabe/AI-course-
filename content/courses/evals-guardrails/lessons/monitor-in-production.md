Evals tell you how your feature behaves on cases you chose. Production tells you how it behaves on cases you didn't. In this lesson you'll trace every model call, build a small dashboard in SQL, sample live traffic for automatic grading and gate releases on your eval suite.

## The problem: quiet regressions

Kettle & Co's reply drafter looked healthy for months. Then a provider model update, a prompt tweak and a holiday surge all landed in the same week. Latency doubled, escalations crept up, and the monthly bill jumped. Without traces, the team couldn't say which change caused what. **You can't debug what you didn't record.**

## Step 1: trace every call

Record one row per model call, with enough to replay and attribute it:

```sql
CREATE TABLE llm_traces (
  id                uuid PRIMARY KEY,
  created_at        timestamptz NOT NULL DEFAULT now(),
  feature           text NOT NULL,      -- e.g. 'refund-reply'
  prompt_version    text NOT NULL,      -- e.g. 'v7', from git
  model             text NOT NULL,
  input             jsonb,              -- scrubbed of PII
  output            text,
  input_tokens      int,
  output_tokens     int,
  cache_read_tokens int,
  latency_ms        int,
  stop_reason       text,
  status            text NOT NULL,      -- 'ok' | 'error'
  error             text,
  feedback          smallint            -- +1 / -1 from the user, if any
);
```

Wrap your client so nobody can forget:

```ts
// trace.ts  (npm install pg @anthropic-ai/sdk)
import Anthropic from "@anthropic-ai/sdk";
import pg from "pg";
import { randomUUID } from "node:crypto";

const client = new Anthropic();
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function tracedCall(feature: string, promptVersion: string,
  params: Anthropic.MessageCreateParamsNonStreaming) {
  const id = randomUUID();
  const started = performance.now();
  try {
    const res = await client.messages.create(params);
    const output = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    await pool.query(
      `INSERT INTO llm_traces (id, feature, prompt_version, model, input, output, input_tokens,
         output_tokens, cache_read_tokens, latency_ms, stop_reason, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'ok')`,
      [id, feature, promptVersion, res.model, JSON.stringify(params.messages), output,
       res.usage.input_tokens, res.usage.output_tokens, res.usage.cache_read_input_tokens ?? 0,
       Math.round(performance.now() - started), res.stop_reason],
    );
    return { traceId: id, res };
  } catch (err) {
    await pool.query(
      `INSERT INTO llm_traces (id, feature, prompt_version, model, latency_ms, status, error)
       VALUES ($1, $2, $3, $4, $5, 'error', $6)`,
      [id, feature, promptVersion, params.model, Math.round(performance.now() - started), String(err)],
    );
    throw err;
  }
}
```

Return `traceId` to the UI so thumbs-up/down can update the right row. Hosted observability tools and OpenTelemetry do the same job at scale; the fields you need are the same.

## Step 2: a dashboard in two queries

```sql
-- Daily health per feature and prompt version
SELECT date_trunc('day', created_at) AS day, feature, prompt_version,
       count(*) AS calls,
       percentile_cont(0.95) WITHIN GROUP (ORDER BY latency_ms) AS p95_ms,
       avg((status = 'error')::int) AS error_rate,
       avg(feedback) FILTER (WHERE feedback IS NOT NULL) AS avg_feedback
  FROM llm_traces
 WHERE created_at > now() - interval '7 days'
 GROUP BY 1, 2, 3
 ORDER BY 1 DESC, 2;

-- Spend per feature, using a price table you maintain from your provider's pricing page
SELECT t.feature,
       sum(t.input_tokens * p.usd_per_mtok_in + t.output_tokens * p.usd_per_mtok_out) / 1e6 AS usd
  FROM llm_traces t JOIN model_prices p USING (model)
 WHERE t.created_at > now() - interval '30 days'
 GROUP BY 1 ORDER BY usd DESC;
```

Keep prices in a table, not in code, and update them when your provider changes them. Cached tokens usually bill at different rates, so add columns for them if you use caching.

## Step 3: online evals on sampled traffic

Every night, sample a few percent of yesterday's traces, run your code graders and calibrated judge from lesson 3, and chart the pass rate by prompt version. Alert when it drops beyond the noise margin for that sample size. Route failing traces into the review queue: they're next month's eval cases.

## Step 4: gate releases in CI

Run the offline suite on every change to prompts, models, retrieval or tools. Fail the build when:

- a **must-pass** case fails (policy, safety, red-team), or
- the pass rate drops by more than the noise margin, comparing the same cases against the last release.

Provider model updates count as changes. **Re-run the suite before switching models**, even when the new one tops public leaderboards; benchmarks pick candidates, your evals pick the winner.

## Pitfalls

- **Logging raw PII.** Scrub inputs and set a retention period.
- **Averages only.** p95 latency and error rate reveal what averages hide.
- **Alerting on noise.** Small daily samples swing a lot; set thresholds with the margin in mind.

## Recap

- Trace every call with feature, prompt version, model, tokens, latency and feedback.
- Watch quality, latency, errors and cost per feature; grade sampled traffic nightly.
- Gate releases and model switches on your eval suite.
