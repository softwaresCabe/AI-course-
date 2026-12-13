The quality of an agent's code is capped by the clarity of your request. A five-part spec takes five minutes to write and saves hours of "no, not like that".

## The problem

Here's a real-looking ticket at Tidewater Bikes, a fictional bike rental startup:

```text
Add rate limiting to the API.
```

An agent can satisfy that in at least a dozen ways: an in-memory counter (which resets on every deploy and breaks with two servers), a new Redis dependency, a third-party middleware package, limits per IP or per API key, on every route or only on writes. Each is a reasonable reading. The agent will pick one and implement it confidently, and you'll find out which one in review.

**Ambiguity doesn't produce errors. It produces plausible wrong code.**

## The technique: a five-part spec

| Part | Answers | Example |
|---|---|---|
| Goal | What's true for the user when this is done? | "API keys that exceed 60 requests/min get a 429" |
| Context | Where does this live, and what should it copy? | "Follow the middleware pattern in `src/middleware/auth.ts`" |
| Constraints | What must not change? | "No new dependencies. Use the existing Postgres connection." |
| Done when | How do we check it? | "Request 61 within a minute returns 429 with `Retry-After`" |
| Out of scope | What should it leave alone? | "Don't touch the admin routes or the auth middleware" |

Two parts matter most.

**Context with a pattern.** "Follow the pattern in this file" is the most valuable sentence in any spec. Prose descriptions of conventions are lossy; a real example is precise, and the agent will read it. Name the helper to reuse and the error class your codebase already has.

**Checkable acceptance criteria.** "Handles errors gracefully" can't be verified. "Returns 400 with code `LIMIT_TOO_LARGE` when `limit` > 100" can be turned straight into a test, which the agent can run. Write each criterion so it maps to a test, a command or a request with an expected response.

## Ask for a plan first

For anything beyond a one-file fix, end your spec with:

```text
Before writing any code, read the relevant files and reply with a short plan:
the files you'll change, your approach, and any questions.
```

Many tools have a dedicated planning mode; a plain instruction works in all of them. A plan exposes wrong assumptions while they're cheap. If the plan says "I'll add the `express-rate-limit` package", you've just learned your spec was missing a constraint.

## A worked example

**Before:**

```text
Add rate limiting to the API.
```

**After:**

```text
## Goal
Protect the public API from abuse: each API key may make at most 60 requests per minute.

## Context
- Public routes are mounted in src/app.ts under /v1.
- Follow the middleware pattern in src/middleware/auth.ts (it already resolves req.apiKey).
- Store counters in Postgres using the existing db client in src/db.ts.
- Throw AppError from src/errors.ts.

## Constraints
- No new dependencies.
- Must work with 2+ server instances (no in-memory counters).
- Don't change any response bodies for requests under the limit.

## Done when
- [ ] Request 61 from one key within 60 seconds returns 429 with a Retry-After header (seconds).
- [ ] A different key is unaffected.
- [ ] Requests without an API key are rejected by auth before the limiter runs.
- [ ] pnpm tsc --noEmit, pnpm lint and pnpm vitest run pass.

## Out of scope
- Admin routes, per-plan limits, dashboards.

Before writing any code, read the relevant files and reply with a short plan.
```

The agent's plan now comes back specific: a `rate_limits` table with a window column, one migration, one middleware file, one test file. You approve it in a minute.

## Pitfalls

- **Adjectives instead of criteria.** "Fast", "clean" and "robust" carry no checkable information. Replace each with a number or a behavior.
- **Fixing the plan but not the spec.** If the plan reveals a gap, update the spec too. You'll reuse its structure, and the next spec will be better.
- **Over-specifying implementation details.** Specify outcomes and constraints; let the agent choose variable names. Micromanaging every line wastes your time and the agent's strengths.
- **Forgetting "out of scope".** Without it, helpful agents refactor neighboring code, and your diff triples.

## Recap

- Ambiguous requests produce confident, plausible, wrong code.
- Use goal, context, constraints, done when, and out of scope, and always point at an existing pattern.
- Ask for a plan first and fix misunderstandings at the cheapest point.

**Next:** you'll give your agent permanent project memory with a context file, so you stop repeating yourself every session.
