Coding agents can read your repo, edit files and run your tests, yet they still invent functions that don't exist. Once you see how the machinery works, you can predict when an agent will verify and when it will guess.

## The problem

You ask an agent to "add a late-return fee to rentals". It writes forty tidy lines, including a call to `formatCents()` from `src/utils/money.ts`. That function doesn't exist. Your helper is called `toCents()`, and it lives in `src/pricing.ts`.

The agent wasn't lazy. It never opened either file, so it predicted what a money helper in a TypeScript project is *probably* called. That's the core thing to understand: **an agent can only be as right as its context.**

## The technique: three moving parts

Every coding agent, whether Claude Code, Cursor's agent, GitHub Copilot's agent mode or something newer, is a **model** wrapped in a **harness**.

| Part | What it is | What it means for you |
|---|---|---|
| Context | Everything the model can "see": system prompt, tool list, your messages, context files, every file read and command output | If a fact isn't here, the model guesses |
| Tools | Read file, search, edit file, run shell command, sometimes fetch a URL | The model *requests* tools; the harness runs them |
| Loop | Decide, then act, then observe the result, then decide again | Quality depends on whether it reads and tests before it edits |

The model itself only produces text. When it "runs the tests", it is actually writing a structured request like *run `pnpm vitest run`*. The harness checks your permission settings, executes the command, and appends the output to the context. Then the model reads that output and decides what to do next.

### What a good loop looks like

A healthy session reads like a careful engineer's terminal history:

1. Search for "late fee" and "pricing" to find relevant code.
2. Read `src/pricing.ts` and `src/routes/rentals.ts`.
3. Edit `src/pricing.ts` to add `lateFeeCents()`.
4. Run the pricing tests. One fails.
5. Read the failure, fix an off-by-one in the grace period, re-run. Green.

A worrying session edits in step one, never runs anything, or runs the tests and then ignores the failure. **Watching the loop is your early-warning system.**

## Permissions: start conservative

Most tools let you choose which tool calls run automatically. A sensible starting point:

- **Auto-approve:** reading files, searching, listing folders.
- **Ask first:** editing files, running shell commands, anything touching the network or Git history.

Loosen it as you build trust in a specific repo. Don't disable the shell entirely, though. Running tests is the agent's best source of truth.

## Why long sessions degrade

Context windows are large but finite, and they fill faster than you'd expect. A single test run can dump thousands of lines. When the window fills, the harness summarizes or drops older turns. Rules you stated two hours ago may survive only as a vague summary, or not at all.

Two habits fix most of this:

- **Start fresh sessions often:** one task, one session. Carry over a short summary, not the whole transcript.
- **Put permanent rules in a context file** (lesson 3), which is loaded into every session automatically.

## A worked example

Here's a read-only prompt that makes the loop visible:

```text
Explain how the rentals pricing works in this repo.
Read the code before you describe it. Do not edit files.
End with: (1) every file you read and command you ran,
(2) anything you stated without reading the source, marked as an assumption.
```

A typical result lists five files read and one test command, then flags an assumption: "I assumed prices include tax; I didn't find where tax is applied." That assumption is gold. It tells you exactly which fact to supply before you ask for any change in that area.

## Pitfalls

- **Trusting tone.** Confident prose says nothing about whether the agent actually read the code. Check the tool calls.
- **Marathon sessions.** After a few hours, earlier instructions fade. Restart with a summary.
- **Assuming it can see your editor.** Open tabs, Slack threads and your intentions are invisible unless you put them in context.
- **Over-permissive defaults on day one.** Auto-approving every command before you understand the agent's habits is how surprises happen.

## Recap

- An agent is a model plus a harness: the model decides, the harness runs tools and feeds results back.
- Missing context is the main cause of invented functions and wrong assumptions.
- Watch the loop, prefer short sessions, and move permanent rules into a context file.

**Next:** you'll write task specs that remove the guesswork before the agent writes a single line.
