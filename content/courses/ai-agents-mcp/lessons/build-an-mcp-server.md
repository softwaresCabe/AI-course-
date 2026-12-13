Your agent's tools currently live inside one script. The moment a second app wants them, such as Claude Code, an IDE assistant or a teammate's agent, you'd be copying code. The Model Context Protocol (MCP) fixes that: wrap the tools in a server once, and any MCP-compatible client can use them.

## The problem: N apps times M integrations

Parcelpoint now has three AI surfaces: the fulfillment agent, a support assistant and engineers using Claude Code. Each needs stock lookups. Without a standard, that's three integrations to build, secure and keep in sync.

## How MCP fits together

- **Hosts and clients**: apps like Claude Code, Claude Desktop, IDEs or your own agent connect to servers.
- **Servers** expose three primitives: **tools** (actions the model can call), **resources** (data the app can read, like a handbook) and **prompts** (reusable templates).
- **Transports**: **stdio** for local servers the client launches as a subprocess, and **Streamable HTTP** for remote, multi-user servers, which use OAuth-based authorization.

Think of it as one plug shape for tools and data. **Write the integration once, use it from any client.**

## Build the server

This uses v2 of the official TypeScript SDK, which ships as separate `@modelcontextprotocol/server` and `@modelcontextprotocol/client` packages.

```bash
npm install @modelcontextprotocol/server zod
npm install -D tsx
```

```ts
// server.ts
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

const stock: Record<string, Record<string, number>> = { "MUG-BLU-12": { A3: 2, B7: 14 } };

const server = new McpServer({ name: "parcelpoint-inventory", version: "1.0.0" });

server.registerTool(
  "check_stock",
  {
    title: "Check stock",
    description: "Return on-hand units per bin for a SKU in the Parcelpoint warehouse.",
    inputSchema: z.object({ sku: z.string().describe("SKU, e.g. MUG-BLU-12") }),
    annotations: { readOnlyHint: true },
  },
  async ({ sku }) => {
    const bins = stock[sku];
    if (!bins) return { content: [{ type: "text", text: `Unknown SKU ${sku}` }], isError: true };
    return { content: [{ type: "text", text: JSON.stringify(bins) }] };
  },
);

server.registerResource(
  "picking-sop",
  "sop://picking",
  { title: "Picking SOP", description: "How short-picks are handled", mimeType: "text/markdown" },
  async (uri) => ({
    contents: [{ uri: uri.href, text: "# Short picks\nReallocate from the nearest bin with stock. Never split across more than 2 bins." }],
  }),
);

await server.connect(new StdioServerTransport());
console.error("parcelpoint-inventory MCP server running on stdio"); // stderr only
```

Still on the v1 line? The same code works with `npm install @modelcontextprotocol/sdk zod` and imports from `@modelcontextprotocol/sdk/server/mcp.js` and `@modelcontextprotocol/sdk/server/stdio.js`. Check the SDK docs for your version, because the API evolves.

## Test it with the MCP Inspector

The Inspector is a small web UI that connects to your server like a client would:

```bash
npx @modelcontextprotocol/inspector npx tsx server.ts
```

Open the URL it prints, list tools, call `check_stock` with `MUG-BLU-12`, and read the `sop://picking` resource. Try an unknown SKU and confirm you get an error result, not a crash.

## Connect it to a real client

In Claude Code, for example:

```bash
claude mcp add parcelpoint -- npx tsx /absolute/path/to/server.ts
```

Then ask: "How many MUG-BLU-12 are in bin B7?" Other hosts, such as Claude Desktop or IDE assistants, take the same command and arguments in their MCP settings; menus move around, so look for an "MCP servers" section.

## Use it from your own agent

Your lesson 3 agent can become an MCP client too. List the server's tools, pass them to the Messages API, and forward each `tool_use` to `callTool`:

```ts
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import type Anthropic from "@anthropic-ai/sdk";

const mcp = new Client({ name: "parcelpoint-agent", version: "1.0.0" });
await mcp.connect(new StdioClientTransport({ command: "npx", args: ["tsx", "server.ts"] }));

const { tools } = await mcp.listTools();
const anthropicTools: Anthropic.Tool[] = tools.map((t) => ({
  name: t.name, description: t.description ?? "", input_schema: t.inputSchema as Anthropic.Tool.InputSchema,
}));
// in the loop: const result = await mcp.callTool({ name: call.name, arguments: call.input as Record<string, unknown> });
```

## Pitfalls

- **Logging to stdout.** On stdio, stdout carries protocol messages. A stray `console.log` corrupts the stream; log to stderr.
- **Treating annotations as security.** `readOnlyHint` is a hint for clients, not enforcement. Enforce permissions in the handler.
- **Vague descriptions.** Clients show the model only names, descriptions and schemas. Be specific about formats and side effects.
- **Exposing everything.** Every tool you add is something a confused or manipulated model can call.

## Recap

- MCP servers expose tools, resources and prompts over stdio or Streamable HTTP.
- `McpServer` plus `registerTool` with a Zod schema is all a basic server needs.
- Test with the Inspector, then connect real clients.

**Next:** you'll add permissions, human approval and prompt-injection defenses.
