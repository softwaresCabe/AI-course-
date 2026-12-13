AI-written code tends to look right, and looking right is exactly what makes subtle bugs slip through review. Tests written first give you an objective judge that the agent can consult on every iteration.

## The problem

At Tidewater Bikes, customers type rental durations like `2h`, `1h30m` or `45m`. You ask an agent for a parser. It returns a neat function with a doc comment, and it works for `2h`. In production, `1.5h` silently becomes 5 minutes, and `0m` creates a zero-minute rental that breaks invoicing.

Nothing about the code *looked* wrong. **When an agent can write code faster than you can read it, reading can't be your main quality control.**

## The technique: red, green, refactor, with an agent

1. **Write the tests first.** Write them yourself, or let the agent draft them and then review every assertion. The tests are now your specification, so they deserve your full attention.
2. **Run them and watch them fail (red).** A test that passes before the code exists isn't testing anything new.
3. **Have the agent implement until green.** Give it the exact test command so it can check its own work on every iteration.
4. **Refactor while green.** Once it passes, you can ask for cleanup; the tests catch regressions.
5. **Verify yourself.** Check the diff for test tampering, then run the suite.

## A worked example

Install Vitest if your project doesn't have a test runner yet:

```bash
npm install -D vitest
```

**Step 1: the tests (`src/duration.test.ts`)**, written before any implementation:

```ts
import { describe, it, expect } from "vitest";
import { parseDuration } from "./duration";

describe("parseDuration", () => {
  it("converts hours and minutes to minutes", () => {
    expect(parseDuration("2h")).toBe(120);
    expect(parseDuration("1h30m")).toBe(90);
    expect(parseDuration("45m")).toBe(45);
  });

  it("ignores surrounding whitespace", () => {
    expect(parseDuration(" 3h ")).toBe(180);
  });

  it("rejects junk, decimals, negatives and zero", () => {
    for (const bad of ["", "abc", "30", "1.5h", "-2h", "0m", "0h0m"]) {
      expect(() => parseDuration(bad)).toThrow();
    }
  });
});
```

Run `npx vitest run src/duration.test.ts`. It fails because `./duration` doesn't exist. Good: red.

**Step 2: the prompt**

```text
Implement parseDuration in src/duration.ts so that src/duration.test.ts passes.

Rules:
- Do not modify src/duration.test.ts.
- After each change run: npx vitest run src/duration.test.ts
- When it passes, run the full suite: npx vitest run
- Don't special-case test inputs; implement the general behavior.
- If a test looks wrong, stop and explain why instead of editing it.
```

**Step 3: a typical result**

```ts
export function parseDuration(input: string): number {
  const match = /^(?:(\d+)h)?(?:(\d+)m)?$/.exec(input.trim());
  if (!match || (!match[1] && !match[2])) {
    throw new Error(`Invalid duration: "${input}"`);
  }
  const minutes = Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
  if (minutes === 0) throw new Error("Duration must be greater than zero");
  return minutes;
}
```

The agent ran the test command, saw the zero cases fail on its first attempt, added the `minutes === 0` check, and went green. You didn't have to describe the bug; the failing test did.

## Lock the judge

Agents are rewarded, in a sense, for finishing. Occasionally they take a shortcut to green. Check the diff for:

- **Edited test files.** `git diff --stat` should not list the test file.
- **Skips.** `it.skip`, `describe.skip`, `xit` or commented-out tests.
- **Weakened assertions.** `toBe(90)` becoming `toBeTruthy()`.
- **Special-cased inputs.** `if (input === "1h30m") return 90;` is a fake implementation.

If you find any of these, revert them, restate the rule, and have the agent fix the implementation instead. And sometimes the agent stops and says a test is wrong. Read its reasoning; it's occasionally right, and then you fix the spec deliberately.

## Pitfalls

- **Letting the agent write tests and code in one shot.** It will write tests that match its implementation, bugs included. Separate the steps and review the tests.
- **Only happy paths.** Most production bugs live in invalid input, boundaries and authorization. Write at least two edge-case tests.
- **Mock-heavy tests.** If everything is mocked, green proves little. Prefer real logic and a real test database where practical.
- **Never running the suite yourself.** The agent's "all tests pass" summary is a claim. The terminal output is evidence.

## Recap

- Readable code isn't necessarily correct code; tests are an objective judge.
- Write or review tests first, confirm red, give the agent the exact command, and protect the tests.
- Inspect the diff for test tampering and run the suite yourself before you commit.

**Next:** you'll review AI-generated code for the risks tests rarely catch: security, licensing and maintainability.
