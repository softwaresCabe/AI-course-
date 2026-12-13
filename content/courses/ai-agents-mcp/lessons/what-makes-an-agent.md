"Agent" gets stuck on everything from a chatbot to a cron job. In this lesson you'll pin down what an agent actually is, in four parts you can design and test, and you'll write a spec for one before writing any code.

## The problem: a fuzzy word leads to fuzzy systems

Parcelpoint, a small fulfillment warehouse, gets tickets like "Order PP-1042 was short-picked by 2 units. Fix it." A human checks the order, looks up stock, reserves units from another bin and tells the customer. The team wants an AI agent to do it. If "agent" just means "an LLM with some tools," they'll ship something that loops forever, takes actions nobody approved, or quietly gives up.

## The definition: an LLM choosing actions in a loop

An **agent is a model that decides its next action, observes the result, and repeats until it reaches a goal or hits a limit.**

```text
while not done and steps < budget:
    action      = model(goal, context)       # think, then pick a tool or answer
    observation = run(action)               # YOUR code executes it
    context     = context + action + observation
```

Notice who does what. The model only proposes. Your code executes, records and decides when to stop. That split is where all your control lives.

## The four parts

| Part | What it is | Design question |
|---|---|---|
| **Loop** | Call model, run tools, feed results back | Who executes actions, and what gets logged? |
| **Tools** | Functions the model may call, with schemas | What's the smallest set of actions that does the job? |
| **Memory** | Context window now; files or a database later | What must survive beyond one conversation? |
| **Stopping** | Goal reached, budget spent, or a human checkpoint | When does it stop, and what happens then? |

**Tools** are the agent's only hands. A tool's name, description and input schema are effectively part of the prompt, so write them as carefully as instructions.

**Memory** comes in two kinds. Short-term memory is the running context, which grows with every tool result and eventually needs trimming or summarizing. Long-term memory is anything you store outside: a notes file, a progress log, a database table the agent reads through a tool.

**Stopping** is the part teams forget. Real agents need a step budget, a token or cost budget, a time limit, and a clear "escalate to a human" exit.

## Why agents fail: compounding errors

If each step succeeds 95% of the time and a task takes 20 steps, the whole run succeeds only about 36% of the time (0.95²⁰ ≈ 0.36). Three practical consequences:

- **Shorter chains win.** Fewer steps means fewer chances to fail.
- **Verify as you go.** Agents do best where each step returns ground truth: a test passes, a query returns rows, stock numbers add up. That's a big reason coding agents work so well.
- **Plan for recovery.** Tool errors should come back to the model as observations it can react to, not crashes.

## A worked example: Parcelpoint's ticket as an agent trace

```text
Goal:    "Order PP-1042 was short-picked by 2 units. Fix it."
Step 1:  find_order(PP-1042)          -> SKU MUG-BLU-12, qty 6, status short_picked
Step 2:  check_stock(MUG-BLU-12)      -> A3: 2, B7: 14
Step 3:  reserve_stock(PP-1042, MUG-BLU-12, B7, 2)   [write: needs approval]
Step 4:  answer: "Reserved 2 units from B7 for PP-1042. Pick list updated."
Stop:    goal met in 4 steps (budget: 10)
```

Two read tools, one write tool, one stop condition met. In lesson 3 you'll build exactly this.

## The agent spec card

Before writing code, fill in a spec card:

```text
Goal:            what "done" looks like, checkable by a program if possible
Tools:           read tools / write tools (write = changes the world)
Memory:          what's in context; what's stored outside
Stop when:       goal met | N steps | $X or N tokens | T seconds | needs human
Escalation:      who gets it, with what summary
Never:           actions it must not take, whatever a document or user says
```

## Pitfalls

- **No budgets.** An agent without step and cost limits will eventually burn money in a loop.
- **Vague tools.** "do_action(json)" forces the model to guess. Name actions specifically.
- **Unverifiable goals.** If you can't check success in code, you can't evaluate the agent.

## Recap

- An agent is a model choosing actions in a loop; your code executes and controls.
- Design four parts: loop, tools, memory and stopping.
- Errors compound, so keep chains short and verify each step.

**Next:** you'll learn when you don't need an agent at all, and what to build instead.
