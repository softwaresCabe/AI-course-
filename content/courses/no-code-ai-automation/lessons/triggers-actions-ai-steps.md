Zapier, Make and n8n look different, but they're built from the same five blocks. Learn the blocks once and you can design a workflow on paper, then build it in whichever tool your company uses.

## The problem: building by clicking around

Most people open an automation tool, pick a trigger and start clicking. Forty minutes later they have half a workflow, a test that fails for unclear reasons and no idea what the AI step should actually return. The tool isn't the problem. **Skipping the design is.**

## The technique: five building blocks

**1. Trigger.** What starts a run. Usually an *event* (a new email, form response, spreadsheet row or Slack message) or a *schedule* (every weekday at 8 a.m.). Some triggers fire instantly; others check for new items every few minutes, depending on the app and your plan. If a workflow feels slow, check this before assuming a bug.

**2. Actions.** What the workflow does in your apps: create a row, post a message, save an email draft, update a CRM record.

**3. Data mapping.** How information flows. Each step produces fields (sender, subject, body, form answers), and you insert those fields into later steps. Most tools show mapped fields as tokens or placeholders like `{{subject}}`.

**4. Logic.** *Filters* stop a run unless a condition is true ("only continue if the sender isn't from our domain"). *Branches* send a run down different paths ("if category is complaint, go left").

**5. AI step.** A prompt with blanks. You write instructions, map in fields from earlier steps, and the model returns text. Use it to **classify, extract, summarize or draft**. The key design decision is the output format:

- If a branch will route on it, ask for **exactly one label from a fixed list**.
- If later steps need several values, ask for **JSON with exact keys**.
- Save free-flowing prose for drafts a human will read.

The same concepts carry different names:

| Concept | Zapier | Make | n8n |
|---|---|---|---|
| The whole automation | Zap | Scenario | Workflow |
| One step | Step (trigger or action) | Module | Node |
| Branching | Paths | Router | IF / Switch nodes |
| Stop unless | Filter | Filter | IF node or filter |

Each tool counts usage differently (you'll see words like tasks, operations, credits or executions), and plans change often, so check the current pricing page rather than relying on memory. n8n can also be self-hosted, which some teams prefer for data control. Menus move around between versions; look for the concept, not a specific button.

## A worked example: Lumen's wholesale lead spec

Dana's winning task from Lesson 1 becomes this spec:

```text
WORKFLOW: Wholesale lead intake
OWNER: Dana    TOOL: Make

TRIGGER: New response to "Wholesale application" form
FILTER: Only continue if email does not contain "test"

STEP 1 (AI, extract + score)
  Input: cafe_name, city, volume_text, about_text
  Prompt: "Extract and score this application using the criteria below...
           Return only JSON: {cafe_name, city, weekly_kg, fit, fit_reason}"
  Output: JSON; fit is "A", "B" or "C"

STEP 2: Add row to "Wholesale leads" sheet
  Columns: timestamp, raw answers, weekly_kg, fit, fit_reason, Status = "New"

STEP 3 (Branch on fit)
  A → Slack #wholesale: summary + mention the sales lead
  B or C → Slack #wholesale: summary only

END STATE: one sheet row + one Slack message per application
HUMAN CHECK: sales lead reviews new rows every morning
```

Notice what the spec settles *before* any building: which fields each step needs, what the AI must return, and how the branch decides. When Dana opens Make, she's just translating.

A useful extra step: paste your spec into ChatGPT, Claude or Gemini and ask, "What edge cases or failure points is this workflow spec missing?" You'll often get good catches, like "what if the same café submits twice?" Decide for yourself which ones matter.

## Pitfalls

- **Vague AI output.** "Summarize this email" can't drive a branch. Specify labels or keys.
- **Forgetting the filter.** Without one, a workflow can trigger on its own notifications or on test data.
- **Mapping the wrong field.** Many email triggers offer both an HTML body and a plain-text body. The plain-text version is usually cleaner for AI steps.
- **No end state.** If you can't say what exists when the run finishes, you can't test it.

## Recap

- Every tool uses the same blocks: **trigger, actions, mapping, logic and AI steps**.
- Make AI output **machine-usable**: one label from a list, or JSON with fixed keys.
- **Write the spec first**; it doubles as documentation.

**Next:** you'll build your first real AI workflow, one that sorts a shared inbox and drafts replies for review.
