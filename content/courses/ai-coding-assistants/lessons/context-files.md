Every agent session starts with amnesia. A short context file in your repo is how you hand the agent the things a new teammate would learn in their first week, automatically and every time.

## The problem

On Monday you tell the agent that Tidewater Bikes uses `pnpm`, not `npm`. On Tuesday it runs `npm install` and creates a second lockfile. On Wednesday it stores a price as `19.99` instead of `1999` cents. You correct it each time, and each correction evaporates when the session ends.

That isn't a model problem. Sessions don't share memory. **If you want the agent to know something every time, it has to be in a file the harness loads every time.**

## The technique: one file, loaded automatically

Most coding agents support a markdown instructions file that's added to the context at the start of every session:

| Tool | File it reads (at the time of writing) |
|---|---|
| Claude Code | `CLAUDE.md` (repo root, plus optional files in subfolders) |
| Many agents (an open convention) | `AGENTS.md` |
| Cursor | Project rules in the `.cursor/rules` folder |
| GitHub Copilot | `.github/copilot-instructions.md` |

File names and features evolve, so check your tool's docs. The content is what matters, and it's the same across tools. If your team uses more than one agent, **keep one source of truth** and make the other file a short pointer to it (or a symlink), so they never drift.

## What earns a line

Every line costs context in every session. Include what the agent can't cheaply infer:

1. **Commands.** Install, run a *single* test file, typecheck, lint, start the dev server. Exact commands, not descriptions.
2. **A map.** Three to eight lines on where things live.
3. **Conventions, with reasons.** "Money is integer cents, because floats cause rounding bugs in invoices." Reasons help the model generalize to cases you didn't list.
4. **Gotchas.** The things that have burned your team: services that must be running, folders that must not be touched, generated files that get overwritten.

Leave out what your linter or formatter already enforces, generic advice ("write clean code"), and long reference material. Link to longer docs instead; the agent can open them when it needs to.

## A worked example

```markdown
Tidewater Bikes API: Node 20 + TypeScript REST API for bike rentals. Postgres via the pg client.

## Commands
- Install: pnpm install (never npm or yarn)
- Run one test file: pnpm vitest run path/to/file.test.ts
- Full suite: pnpm vitest run
- Typecheck: pnpm tsc --noEmit
- Lint: pnpm lint

## Map
- src/routes/: one file per resource (bikes, rentals, customers)
- src/schemas/: zod input schemas, one per route
- src/pricing.ts: all price math
- migrations/: SQL migrations, applied with pnpm db:migrate

## Conventions
- Money is integer cents (prices_cents columns), because floats cause rounding bugs.
- Validate every request body with a zod schema in src/schemas/; copy src/schemas/bikes.ts.
- Throw AppError from src/errors.ts; the error middleware formats responses.
- SQL uses parameters ($1, $2), never string interpolation.

## Gotchas
- Tests need Postgres: run docker compose up -d db first.
- Never edit src/legacy/billing/ (frozen until the billing rewrite).
- migrations/ files are append-only; create a new one instead of editing an old one.
```

That's about 30 lines. You can read it aloud in under two minutes, and it prevents most of the week's repeated corrections.

### Test it

Open a fresh session and ask: *"How do I run a single test file here, and what must you never edit?"* If the agent answers correctly without searching, the file works. If it hesitates, make the relevant line more specific.

## Keep it alive

- **Two-strikes rule:** correct the agent about the same thing twice, add a line.
- **Review it like code:** commit it and change it through pull requests so the team agrees on the rules.
- **Prune:** outdated instructions are worse than none. Delete rules for code that no longer exists.
- **Scope with subfolders:** if your tool supports nested files, put frontend-only rules in the frontend folder instead of bloating the root file.

## Pitfalls

- **Secrets.** Never put passwords, tokens or customer data in the file. It's committed to Git and sent to the model in every session.
- **Bloat.** A 1,000-line file buries the five rules that matter. Shorter files get followed more reliably.
- **Vague rules.** "Be careful with the database" changes nothing. "Run `pnpm db:migrate` after pulling" does.
- **Shouting.** Writing rules in all caps is a poor substitute for a specific rule with a reason.

## Recap

- Sessions don't remember; context files do, because they're loaded every time.
- Include commands, a map, conventions with reasons, and gotchas, and keep it short.
- Treat it as code: add on the second correction, review in PRs, prune often.

**Next:** you'll make your test suite the judge of AI-written code by writing the tests first.
