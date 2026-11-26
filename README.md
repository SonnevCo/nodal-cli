# `@sonnevhq/nodal` — Universal AI Capability CLI, MCP Bridge & TypeScript SDK

**One Connection for Every AI Capability, Skill & MCP.**  
Website: [https://nodal.sonnev.com](https://nodal.sonnev.com)

`@sonnevhq/nodal` is the official open-source CLI, stdio-to-HTTP MCP bridge, Universal Skills Installer, and TypeScript SDK for **Nodal** by Sonnev.

---

## Quick Start (1-Line Agent Setup)

Auto-detect installed AI coding clients (Claude Desktop, Claude Code, Cursor, Windsurf, VS Code) and configure Nodal MCP automatically:

```bash
npx @sonnevhq/nodal init
```

Install any skill from the Nodal Registry (`https://nodal.sonnev.com/.well-known/agent-skills/`):

```bash
npx @sonnevhq/nodal add pm-prd-template
npx @sonnevhq/nodal add vercel-deploy-to-vercel --agent cursor
```

Run the stdio-to-HTTP MCP bridge pointing to `https://nodal.sonnev.com/api/mcp`:

```bash
npx @sonnevhq/nodal mcp
```

---

## CLI Commands

| Command | Description |
| :--- | :--- |
| `npx @sonnevhq/nodal init` | Auto-detect installed AI clients (Claude Desktop, Claude Code, Cursor, Windsurf, VS Code) and write the Nodal MCP configuration |
| `npx @sonnevhq/nodal mcp` | Start the stdio-to-HTTP MCP bridge to `https://nodal.sonnev.com/api/mcp` |
| `npx @sonnevhq/nodal add <skill> [-a <agent>]` | Fetch `SKILL.md` from Nodal and install into Claude Code, Cursor, Windsurf, Cline, VS Code, or `.agents/skills` |
| `npx @sonnevhq/nodal skills [query]` | List or search available skills from `/.well-known/agent-skills/index.json` |
| `npx @sonnevhq/nodal search <query>` | Search the Nodal Capability Registry (1,470+ verified capabilities) |
| `npx @sonnevhq/nodal inspect <slug>` | Inspect provenance, Git commit SHA, SHA-256 digest, scopes, and dependencies |
| `npx @sonnevhq/nodal resolve <task>` | Decompose a natural-language task into an ordered capability execution plan |
| `npx @sonnevhq/nodal run <task>` | Create and execute a server-side capability run via `/api/v1/runs` |
| `npx @sonnevhq/nodal approve <runId> <approvalId>` | Submit human-in-the-loop authorization for a sensitive step |
| `npx @sonnevhq/nodal login [--key <key>]` | Authenticate with `nodal.sonnev.com` and store credentials in `~/.nodal/credentials.json` |
| `npx @sonnevhq/nodal connect [provider]` | View or verify upstream provider connections managed via Nodal |

---

## TypeScript SDK Usage

```typescript
import { NodalClient } from '@sonnevhq/nodal';

const nodal = new NodalClient({
  apiKey: process.env.NODAL_API_KEY,
});

// 1. Search capabilities
const results = await nodal.searchCapabilities('product requirements document');

// 2. Resolve & execute a task on Nodal
const run = await nodal.runTask('Draft a PRD and prioritize features with RICE');
console.log(run.id, run.status);
```

---

## License

Apache-2.0 © [Sonnev](https://sonnev.com)
