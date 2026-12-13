Tests catch wrong behavior you thought to test. Review catches the rest: the injection nobody wrote a test for, the dependency with an incompatible license, the duplicate helper that will rot. Here's a checklist built for the ways AI code actually fails.

## The problem

An agent adds a "view rental" endpoint to the Tidewater Bikes API. The tests pass, the demo works, the code is tidy:

```ts
app.get("/rentals/:id", requireLogin, async (req, res) => {
  const { rows } = await db.query(
    `SELECT * FROM rentals WHERE id = '${req.params.id}'`
  );
  res.json(rows[0]);
});
```

There are two serious bugs here, and neither would show up in a happy-path test:

1. **SQL injection.** The id is pasted into the SQL string. A crafted value can change the query.
2. **Broken authorization.** It checks that *someone* is logged in, not that the rental belongs to *them*. Any customer can read any rental by changing the number in the URL.

**If you merge it, you own it.** The model won't be on call, and "the AI wrote it" isn't an answer an auditor accepts.

## The technique: a four-lens checklist

### 1. Security

- **Injection:** SQL, shell commands or HTML built from strings containing user input.
- **Authorization:** for every new endpoint or query, ask "can user A reach user B's data?"
- **Secrets and personal data:** hardcoded keys, tokens in logs, raw errors returned to clients.
- **Dependencies:** models sometimes suggest package names that sound right but don't exist, and attackers can register those names. Before installing, confirm the package is real, actively maintained and the one you meant.
- **Unsafe defaults:** wide-open CORS, disabled TLS verification, permissive file paths.

### 2. Licensing

- Check every **new dependency's license** against your company's policy.
- Look twice at **large blocks that look copied** from a well-known project. Some assistants can flag or block suggestions that match public code; enable that if your policy requires it.
- When in doubt, ask whoever owns open-source compliance at your company. Don't ask the model to rule on it.

### 3. Maintainability

- Does it **duplicate an existing helper** instead of reusing it?
- Did it add **abstraction nobody asked for** (factories, interfaces with one implementation)?
- Are there **comments that narrate** the obvious, or stale comments that now lie?
- Does it **follow your patterns**, as described in your context file?

### 4. Scope

- Does `git diff --stat` show only the files you expected?
- Are there **unrelated edits**, like renames, formatting churn or drive-by refactors? Ask for those to be reverted or split into a separate PR.

## A worked example: the fix

```ts
app.get("/rentals/:id", requireLogin, async (req, res) => {
  const { rows } = await db.query(
    "SELECT id, bike_id, starts_at, ends_at, price_cents FROM rentals WHERE id = $1 AND customer_id = $2",
    [req.params.id, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: "Not found" });
  res.json(rows[0]);
});
```

- **Parameterized query** (`$1`, `$2` with the `pg` client): the database treats input as data, never as SQL.
- **Ownership in the WHERE clause:** the query can only ever return the caller's rental.
- **404 for someone else's rental:** doesn't reveal whether that rental exists.
- **Explicit columns:** no accidental leaks when someone adds a sensitive column later.

Then turn the finding into a permanent guard with a test: customer A requests customer B's rental and gets a 404.

## Using AI as a second reviewer

A fresh agent session, without the context of having written the code, makes a decent adversarial reviewer:

```text
Review this diff as a skeptical senior engineer. Do not change code yet.
Check for: injection, missing authorization, secrets or personal data in code/logs/errors,
new dependencies (exist? maintained? license?), duplicated helpers, and unrelated changes.
For each finding give file:line, severity and a one-line reason. Write "none found" for empty categories.
```

Treat its output as **leads, not verdicts.** Verify each finding in the code; it will produce some false positives, and it can miss things too. You remain the reviewer of record.

## Pitfalls

- **Reviewing only what the tests cover.** Tests show the happy path works; review hunts for the paths nobody tested.
- **Installing first, checking later.** Some package install scripts run code immediately. Verify before you install.
- **Accepting giant diffs.** If a diff is too large to review properly, it's too large to merge. Ask for smaller steps.
- **Rubber-stamping AI review output.** Blindly applying a dozen "fixes" can introduce new bugs.

## Recap

- AI code fails in patterned ways, so a checklist works: security, licensing, maintainability, scope.
- Always ask "can user A reach user B's data?" and use parameterized queries.
- Use an AI reviewer for leads, verify everything, and turn serious findings into tests.

**Next:** you'll put it all together in a plan, implement, verify, commit loop that keeps every change small and reversible.
