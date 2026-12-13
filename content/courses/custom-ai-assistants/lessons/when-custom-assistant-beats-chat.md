If you paste the same instructions and the same documents into a new AI chat every week, you're paying a copy-paste tax. A custom assistant removes it, but only for the right tasks. This lesson shows you how to pick them.

## The problem: everyone's prompt is a little different

Marcus leads a six-person support team at Fernhill Software, which makes scheduling software for field-service companies like plumbers and HVAC installers. Each of his agents uses AI to draft replies. Each one has their own prompt, pastes in different help articles, and gets a different tone. One agent's drafts promise refunds the policy doesn't allow. Another's read like a legal notice.

The fix isn't a better prompt for each person. It's **one shared assistant** that starts every conversation with the same instructions and the same source documents.

## What a custom assistant is

A custom assistant bundles three things:

1. **Saved instructions** that shape every reply: role, process, format and rules.
2. **Knowledge files** it can search: help articles, policies, style guides.
3. **Optional extras**, depending on the tool: capabilities like web search or file analysis, connections to other apps, and sharing with colleagues.

The main tools name them differently. ChatGPT has **custom GPTs**, Claude has **Projects**, and Gemini has **Gems**. ChatGPT also has projects of its own. They differ in features, sharing and plan requirements, and those details change often, so check what your company's plan supports. The skills in this course (scoping, instructions, knowledge, testing and safe sharing) work the same in all of them.

## The technique: the 4R test

For each task you're considering, ask four questions:

| R | Question | Yes looks like |
|---|---|---|
| **Repeat** | Do you do it weekly or more? | Daily support replies, weekly reports |
| **Rules** | Do you retype the same instructions? | "Use our tone, keep it under 150 words, never promise dates" |
| **Reference** | Does it need the same documents every time? | Help center, policy, style guide |
| **Reach** | Would others use it too? | The whole team does this task |

- **3–4 yeses: build an assistant.**
- **1–2 yeses: save the prompt** in a prompt library instead. It's faster and good enough.

### When it's the wrong tool

- **One-off tasks.** Setup takes longer than the task.
- **Live data it can't reach.** An assistant can't tell you today's order status unless it's connected to that system and your company allows it.
- **High-stakes decisions.** Approving contracts, giving legal or medical advice, making hiring decisions. Assistants prepare work; accountable people decide.

## A worked example: Fernhill's shortlist

Marcus scores three ideas:

| Candidate | Repeat | Rules | Reference | Reach | Score |
|---|---|---|---|---|---|
| Draft replies to customer tickets | Yes | Yes | Yes | Yes | 4 |
| Summarize monthly ticket trends for leadership | No | Yes | No | No | 1 |
| Decide which customers get a goodwill credit | Yes | Yes | Yes | Yes | 4, but high-stakes |

The ticket-trends summary becomes a saved prompt. The credit decision stays with a human: the assistant can *draft* the explanation, but a team lead approves the credit. Ticket replies win.

Before opening any builder, Marcus writes a **charter**:

```text
ASSISTANT CHARTER
Name: Fernhill Reply Assistant
Users: 6 support agents, about 40 times a day in total
The one job: Draft a reply to a customer ticket that is accurate,
  on-brand and ready for an agent to edit and send.
Inputs: The customer's message, plus the plan name if known.
Outputs: A reply under 150 words, the help article it relied on,
  and any flags for the agent.
Knowledge it needs: Top help articles, billing and refund policy,
  known-issues list, tone guide.
Not for: Approving refunds or credits, diagnosing bugs not in the
  known-issues list, answering legal or security questionnaires,
  sending anything without an agent's review.
4R score: Repeat Y, Rules Y, Reference Y, Reach Y
```

The **"Not for"** line is the one people skip, and it's the one that keeps the assistant out of trouble. It also becomes the out-of-scope section of the instructions you'll write next lesson.

## Pitfalls

- **Building for a task you do twice a year.** Use a chat.
- **One assistant for everything.** "Team helper" assistants do many things badly. One job per assistant.
- **Skipping the charter.** Without a clear job, instructions sprawl and testing has nothing to measure against.
- **Assuming features are the same everywhere.** Sharing and file options vary by tool and plan. Check before promising your team.

## Recap

- A custom assistant = **saved instructions + knowledge files + optional extras**, under different names in different tools.
- Use the **4R test**: Repeat, Rules, Reference, Reach. Three or more yeses means build.
- Write a **one-paragraph charter**, including what the assistant is *not* for.

**Next:** you'll turn your charter into system instructions that hold up on real, messy requests.
