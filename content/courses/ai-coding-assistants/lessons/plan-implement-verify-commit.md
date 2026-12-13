The engineers who get the most out of coding agents aren't the ones with the cleverest prompts. They run a tight, boring loop: plan, implement one step, verify, commit, repeat. Here's how to run it with any tool.

## The problem

"Add customer loyalty points" goes into the agent at 10:00. At 10:40 there's a 2,000-line diff across 40 files: a migration, new routes, a refactored pricing module, updated tests, and a reformatted config file nobody asked about. Some of it is excellent. You can't tell which parts without reviewing everything, so you either rubber-stamp it or throw it all away.

**The problem isn't the model. It's the batch size.**

## The technique: four steps, many small loops

### 1. Plan

Start read-only. Ask the agent to explore the relevant code and propose:

- the files it will change and why,
- numbered steps, each small enough to verify on its own,
- risks and open questions.

Use your tool's plan mode if it has one; otherwise just say "don't edit anything yet". For multi-step work, have the agent **write the plan to a file** such as `docs/plans/loyalty-points.md`. A plan file survives fresh sessions, gives you something concrete to edit, and becomes a checklist.

### 2. Implement one step

```text
Implement step 2 of docs/plans/loyalty-points.md only.
Follow the conventions in CLAUDE.md. No new dependencies.
Then run pnpm tsc --noEmit, pnpm lint and pnpm vitest run and show me the output.
```

One step per iteration keeps diffs small enough to read. If the agent hits the **same error two or three times**, stop it. Repeated failure means it lacks a fact: give it the fact, point it at the relevant file, or debug that part yourself.

### 3. Verify

```bash
pnpm tsc --noEmit     # types
pnpm lint             # style and obvious mistakes
pnpm vitest run       # behavior
git diff --stat       # scope: only the files this step should touch?
git diff              # read it, all of it
```

Look at the real command output, not just the agent's summary of it. If `git diff --stat` shows files outside the step's scope, revert them before moving on. If the diff is too long to read comfortably, the step was too big; split it. For anything user-facing, run the app and try the feature yourself.

### 4. Commit

```bash
git add -A
git commit -m "Add loyalty_points column and migration

Step 2 of docs/plans/loyalty-points.md. Points stored as integer,
default 0, backfilled for existing customers."
```

Commit after **every verified step**. Each commit is a checkpoint: if step 4 goes sideways, `git restore .` or a revert takes you back to a known-good state in seconds. Some agents also offer their own checkpoints or undo; Git is the one that works everywhere and that your team can see.

## A worked example

Here's what the loyalty-points ticket looks like when run through the loop:

| Step | What changed | Verified with | Correction | Commit |
|---|---|---|---|---|
| Plan | `docs/plans/loyalty-points.md`, 4 steps | Read and edited | Removed a proposed Redis cache | `Add plan for loyalty points` |
| 1 | Migration + column | migrate, tests | none | `Add loyalty_points column` |
| 2 | `awardPoints()` in pricing | 6 new unit tests | Agent used floats; told it "integer points" | `Award points on completed rental` |
| 3 | `GET /customers/me/points` | route tests incl. auth case | Added missing ownership check | `Expose customer points` |
| 4 | Plan file marked done | full suite | none | `Mark loyalty plan complete` |

Five small commits, each reviewed in a couple of minutes. Two corrections caught early, when they cost a sentence instead of a rewrite. Notice the float-versus-integer correction: that's a candidate for a new line in your context file.

## Working in parallel, safely

Once the loop is comfortable, you may want two agents working at once, say one on a bug fix and one on a feature. Give each its own **branch in a separate Git worktree** (`git worktree add ../tidewater-bugfix -b fix/late-fee`) so they don't edit the same files under each other. Review and merge each through the same loop.

When a task is done, **start a fresh session** for the next one. A clean context is faster, cheaper and less confused than a long-running session carrying three old tasks.

## Pitfalls

- **Skipping the plan "because it's simple".** Simple tasks that touch several files are exactly where wrong assumptions hide.
- **Trusting summaries.** "All tests pass" is a claim; the output is evidence.
- **Letting the agent grind.** Three identical failures in a row is your cue to step in.
- **Committing everything at the end.** One giant commit removes every checkpoint the loop gave you.

## Recap

- Plan first, in a file, and edit the plan before any code changes.
- Implement one step at a time, and verify with typecheck, lint, tests and your own read of the diff.
- Commit after every verified step, isolate parallel work in worktrees, and start fresh sessions per task.
