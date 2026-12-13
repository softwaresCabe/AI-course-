Every AI feature you'll build, from chat to extraction to agents, sits on one HTTP call. Learn its shape once and the rest of this course is just more fields on the same request.

## The problem

Quillbox, a fictional helpdesk tool for online stores, wants a "suggest a reply" button. In the playground it works beautifully. In code, the questions start: where do instructions go? Why doesn't the follow-up remember the first message? Why did the answer stop mid-sentence? What will this cost?

All four answers live in the request and response you're about to dissect.

## The technique: one request, three response fields

### Setup

```bash
mkdir llm-cli && cd llm-cli
npm init -y && npm pkg set type=module
npm install @anthropic-ai/sdk
npm install -D tsx
export ANTHROPIC_API_KEY=your-key-here   # never hardcode keys
```

### The call (TypeScript)

```ts
// first-call.ts — run with: npx tsx first-call.ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment
const model = process.env.MODEL ?? "claude-sonnet-5-5";

const response = await client.messages.create({
  model,
  max_tokens: 4096,
  system:
    "You are Quillbox's support assistant. Answer in at most three sentences. " +
    "If you are not sure, say what you would check instead of guessing.",
  messages: [
    {
      role: "user",
      content: "A customer's CSV export is missing the 'tags' column. What should I check first?",
    },
  ],
});

for (const block of response.content) {
  if (block.type === "text") console.log(block.text);
}
console.log("stop_reason:", response.stop_reason);
console.log("tokens in/out:", response.usage.input_tokens, response.usage.output_tokens);
```

| Request field | What it does |
|---|---|
| `model` | Which model answers. Reading it from an env var makes upgrades a config change. |
| `max_tokens` | Hard cap on generated tokens. You pay for tokens generated, not for the cap. |
| `system` | Persistent instructions: role, rules, tone, output length. |
| `messages` | The conversation: alternating `user` and `assistant` turns, starting with `user`. |

**Reading the response:**

- **`content`** is a list of typed blocks. Today you'll see `text`; later you'll see `tool_use`, and some models also return `thinking` blocks. Always filter by `type`.
- **`stop_reason`** explains why generation ended: `end_turn` (finished), `max_tokens` (cut off at your cap), `tool_use` (wants a tool, lesson 4), and others such as `refusal`. Treat anything other than the reason you expect as something to handle.
- **`usage`** gives `input_tokens` and `output_tokens`, the two numbers that determine cost.

### The same call in Python

```bash
pip install anthropic
```

```python
import os
import anthropic

client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY

response = client.messages.create(
    model=os.environ.get("MODEL", "claude-sonnet-5-5"),
    max_tokens=4096,
    system="You are Quillbox's support assistant. Answer in at most three sentences.",
    messages=[{"role": "user", "content": "A CSV export is missing the 'tags' column. What should I check?"}],
)

print("".join(block.text for block in response.content if block.type == "text"))
print(response.stop_reason, response.usage.input_tokens, response.usage.output_tokens)
```

Other providers use different names for the same ideas (OpenAI's SDK, for example, has its own request and response shapes), but system instructions, a message list, an output cap and token usage are universal.

## The API has no memory

Each request is independent. A chat feels continuous only because **your code resends the conversation**:

```ts
const history: Anthropic.MessageParam[] = [];

async function ask(question: string) {
  history.push({ role: "user", content: question });
  const res = await client.messages.create({ model, max_tokens: 4096, messages: history });
  history.push({ role: "assistant", content: res.content });
  return res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
}

await ask("Suggest a name for a macro that closes duplicate tickets.");
await ask("Make it shorter."); // works only because the first turn was resent
```

The consequence: every turn re-bills all earlier turns as input tokens. Long conversations get steadily slower and more expensive, which is why lesson 5 is about measuring.

## Tokens, briefly

Models read and write **tokens**, chunks of text averaging roughly four characters of English. Code and many non-English languages use more tokens per word. Context limits, `max_tokens` and pricing are all in tokens, and output tokens typically cost more than input tokens. When you need an exact count before sending, use the provider's token-counting endpoint rather than estimating.

## Pitfalls

- **`response.content[0].text`.** The first block isn't guaranteed to be text. Filter by type.
- **Ignoring `stop_reason`.** A `max_tokens` stop means the answer is incomplete. Show a fallback or retry with a larger limit.
- **Keys in code.** Use environment variables locally and a secrets manager in production.
- **Lowballing `max_tokens`.** A tight cap silently truncates. Control length in the prompt; use the cap as a safety net.

## Recap

- A request is `model`, `max_tokens`, `system` and `messages`; a response is typed `content`, `stop_reason` and `usage`.
- The API is stateless: you resend history, and you pay for it each turn.
- Log `stop_reason` and token usage from your very first call.

**Next:** you'll stream responses into a web UI so users see words in about a second.
