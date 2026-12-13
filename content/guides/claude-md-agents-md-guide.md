---
title: CLAUDE.md and AGENTS.md: Context Files That Work
description: What to put in CLAUDE.md or AGENTS.md so coding agents run the right commands and follow your conventions, with a full template and common mistakes to avoid.
course: ai-coding-assistants
keywords: [claude.md, agents.md, claude code context file, ai coding agent instructions, coding agent best practices]
date: 2026-12-12
---
Every time you start a session with an AI coding agent, it walks into your repository with no memory of the last one. It doesn't know your test command, that `lib/generated/` is built by a script, or that your team never uses default exports. A context file fixes that: a short markdown file the agent loads automatically at the start of each session. This guide covers what belongs in one, what doesn't, and how to keep it useful as your project changes.

## What context files are

A context file is plain markdown at the root of your repo that coding agents read before they start working.

- **CLAUDE.md** is the file Claude Code reads. It can also pick up files in subdirectories and a personal, user-level file for preferences that apply to all your projects.
- **AGENTS.md** is an open convention that many other coding agents and editors read for the same purpose.

The idea is the same either way: **give the agent the project knowledge a new senior teammate would need on day one**, in as few lines as possible. If your team uses several tools, keep one canonical file and point the other at it. Some tools support importing another file from the context file, but check your tool's docs for the current syntax.

## Why short beats thorough

It's tempting to write a 500-line onboarding document. Don't. The context file is loaded into the model's context window every session, which has two costs:

1. **Tokens.** Every line uses context space that could hold your actual code.
2. **Attention.** The more instructions there are, the less weight each one gets. The rule that really matters gets lost among fifty that don't.

A good context file is usually somewhere between 30 and 150 lines. **Write the things the agent can't easily discover and will get wrong without being told.** Skip anything it can learn by reading `package.json` or skimming the code.

## The four sections that matter

### 1. Commands

The single most valuable section. Agents run commands constantly, and guessing wrong wastes minutes per task.

```md
## Commands
- Install: `npm ci`
- Dev server: `npm run dev` (port 3000)
- Test (all): `npm test -- --run`
- Test (one file): `npm test -- --run src/pricing.test.ts`
- Lint + typecheck: `npm run lint && npm run typecheck`
- Regenerate content: `npm run content` (writes lib/generated/)
```

Include the exact flags. "Run the tests" invites a watch-mode command that never exits.

### 2. Conventions

Patterns that aren't obvious from a quick read, or where the codebase is inconsistent and you want new code to follow the newer style.

```md
## Conventions
- TypeScript strict. No `any`; use `unknown` and narrow.
- Validate all external input with zod schemas in `lib/schemas/`.
- Server components by default; add "use client" only when needed.
- Named exports only.
- Errors: throw `AppError` from `lib/errors.ts`, never raw strings.
```

### 3. Don'ts (the landmines)

The mistakes that are expensive or that the agent keeps making.

```md
## Don't
- Don't edit anything in `lib/generated/`. Change the source and run `npm run content`.
- Don't add dependencies without asking first.
- Don't change database migrations that have already been applied; add a new one.
- Never commit `.env*` files or print secrets in logs.
```

### 4. Definition of done

This tells the agent when to stop, and what to prove before it says it's finished.

```md
## Done means
- Tests and lint pass. Show the command output.
- New behavior has a test.
- No unrelated files changed.
- Summarize what changed and anything you weren't sure about.
```

**This section quietly does the most work.** Agents are good at iterating against a clear, checkable goal, and "tests pass, show the output" is exactly that.

## A complete example

Here's a context file for a fictional Next.js app at Lumen Analytics:

```md
Lumen dashboard: project notes for coding agents.

Next.js app (App Router) + Postgres. Customer-facing analytics dashboards.

## Map
- app/        routes and UI
- lib/        business logic (pure functions, tested)
- lib/db/     queries via `pg`; SQL lives in .sql files next to the query
- scripts/    build and maintenance scripts

## Commands
- Test: `npm test -- --run` | one file: `npm test -- --run [path]`
- Lint + types: `npm run lint && npm run typecheck`
- Local DB: `docker compose up -d db`, then `npm run db:migrate`

## Conventions
- Validate request bodies with zod (lib/schemas/).
- Money is integer cents. Never floats.
- Dates are UTC in the DB; format in the UI only.

## Don't
- Don't edit lib/generated/*. Run `npm run content`.
- Don't add dependencies without asking.
- Don't write raw string-concatenated SQL. Use parameters.

## Done means
- Tests + lint + typecheck pass (show the output).
- New logic in lib/ has unit tests.
- Summarize changes and open questions.
```

That's about 30 lines, and it prevents most of the mistakes agents make in an unfamiliar codebase.

## How to grow it without bloating it

Start small, then use one rule: **when the agent makes the same mistake twice, add one line.** Not before. A context file built from real mistakes stays short and relevant. One built from imagined problems grows long and gets ignored.

A few more habits:

- **Treat it like code.** Commit it, review changes to it in pull requests, and delete lines that no longer apply. A wrong instruction is worse than a missing one.
- **Be specific.** "Write clean code" changes nothing. "Functions over 40 lines should be split" changes behavior.
- **Prefer pointers to copies.** Rather than pasting your whole API style guide, write "Follow docs/api-style.md when adding endpoints." The agent can read it when it's relevant.
- **Use subdirectory files for big repos.** A monorepo can have a short root file plus focused files inside each package, where the tool supports it.
- **Keep personal preferences out of the shared file.** Your preference for verbose explanations belongs in your user-level file, not in the team's repo.

## Common mistakes

- **Secrets in the file.** Never put API keys, connection strings or internal URLs you wouldn't commit. The file goes into git and into the model's context.
- **Instructions that contradict the code.** If the file says "we use Jest" but the repo uses Vitest, the agent gets confused. Update the file when tooling changes.
- **Writing it for humans only.** Long background stories help people, not agents. Keep the context file operational; put the history in your README.
- **Expecting it to enforce anything.** A context file is guidance, not a guardrail. Back the important rules with real enforcement: CI checks, lint rules, tests and file permissions. Review agent diffs like any other pull request.

## Keep going

Context files are lesson 3 of [Ship Faster with AI Coding Assistants](/courses/ai-coding-assistants). The course covers the full workflow: how coding agents actually work (context, tools and loops), writing specs that produce good code, test-driven AI coding, reviewing AI-written code for security and licensing issues, and a plan → implement → verify → commit routine. Lesson 1 is free, and every lesson ends with a hands-on task in your own repo.
