<div align="center">
  <h1>@sonnevhq/nodal</h1>
  <p><strong>One Connection for Every AI Capability, Skill &amp; MCP.</strong></p>
  <p>Official open-source CLI, stdio-to-HTTP MCP bridge, Universal Skills Installer, and TypeScript SDK for <a href="https://nodal.sonnev.com">Nodal</a> by <a href="https://sonnev.com">Sonnev</a>.</p>

  <p>
    <a href="https://www.npmjs.com/package/@sonnevhq/nodal"><img src="https://img.shields.io/npm/v/@sonnevhq/nodal?color=0A0B0D&label=npm" alt="npm version" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue.svg" alt="License: Apache-2.0" /></a>
    <a href="https://nodal.sonnev.com/agents"><img src="https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20Stdio-brightgreen" alt="MCP Support" /></a>
    <a href="https://lobehub.com/mcp/sonnevco-nodal-cli"><img src="https://lobehub.com/badge/mcp/sonnevco-nodal-cli" alt="MCP Badge" /></a>
  </p>

  <p>
    <a href="https://rapidlaunches.com/launch/nodal" rel="nofollow" target="_blank"><img src="https://rapidlaunches.com/badge/nodal.svg?kind=verified&amp;shape=outline&amp;mode=light&amp;size=s&amp;v=2" alt="Verified on Rapid Launches" width="188" height="40" loading="lazy" decoding="async" /></a>
  </p>

  <p>
    <a href="#quick-start">Quick Start</a> •
    <a href="#cli-reference">CLI Reference</a> •
    <a href="#universal-skills-installer">Skills Installer</a> •
    <a href="#mcp-bridge">MCP Bridge</a> •
    <a href="#typescript-sdk">TypeScript SDK</a> •
    <a href="#open-core-architecture">Architecture</a>
  </p>
</div>

---

## Why Nodal?

AI developers and teams shouldn't have to wire dozens of fragmented MCP servers, proprietary skill CLIs, and brittle API wrappers.

**Connect once to Nodal.** `@sonnevhq/nodal` connects your coding agent, IDE, or application to **1,600+ verified Agent Skills, MCP servers, and CLI tools** pinned by Git commit SHA, SHA-256 content digest, and per-skill license verification—plus **460+ curated AI tools** on [nodal.sonnev.com](https://nodal.sonnev.com).

- **1-Line IDE Auto-Configuration**: Automatically detects **Claude Desktop**, **Claude Code**, **Cursor**, **Windsurf**, and **VS Code** and writes the Nodal MCP configuration.
- **Universal Skills Installer**: Fetches verified `SKILL.md` manifests directly from `https://nodal.sonnev.com/.well-known/agent-skills/` and installs them into `.claude/skills/`, `.cursor/skills/`, `.windsurf/skills/`, `.clinerules/`, `.github/skills/`, `~/.gemini/antigravity/skills/`, or `.agents/skills/`.
- **Thin Stdio-to-HTTP MCP Bridge**: Bridges stdio-only MCP hosts directly to Nodal's Streamable HTTP MCP gateway (`https://nodal.sonnev.com/api/mcp`) with Bearer authentication.
- **Zero-Dependency TypeScript SDK**: Lightweight, typed `NodalClient` built on native Node.js `fetch` (`>= 18`).

---

## Quick Start

### 1. Auto-Configure Your Coding Agents & IDEs

Run this single command in your workspace:

```bash
npx @sonnevhq/nodal init
```

This writes `nodal.config.json` and automatically configures Nodal MCP for any detected clients (**Cursor**, **Claude Code**, **Claude Desktop**, **Windsurf**, and **VS Code**). Pass `--dry-run` to preview changes without writing files.

### 2. Install Any Verified Skill Locally

```bash
# Universal install (.agents/skills/<slug>/SKILL.md)
npx @sonnevhq/nodal add pm-prd-template

# Target a specific agent or IDE
npx @sonnevhq/nodal add vercel-deploy-to-vercel -a claude-code
npx @sonnevhq/nodal add vercel-react-best-practices -a cursor
npx @sonnevhq/nodal add pm-prd-template -a windsurf
npx @sonnevhq/nodal add pm-prd-template -a cline
npx @sonnevhq/nodal add pm-prd-template -a vscode
npx @sonnevhq/nodal add anthropic-mcp-builder -a antigravity -g
```

### 3. Global Installation (Optional)

```bash
npm install -g @sonnevhq/nodal
nodal --help
```

---

## CLI Reference

| Command | Description |
| :--- | :--- |
| `nodal init [--dry-run]` | Auto-detect installed clients (Claude Desktop, Claude Code, Cursor, Windsurf, VS Code) and configure Nodal MCP |
| `nodal mcp` | Start the stdio-to-HTTP MCP bridge pointing to `https://nodal.sonnev.com/api/mcp` |
| `nodal add <skill> [-a <agent>] [-g]` | Fetch verified `SKILL.md` from Nodal and install into your target agent's skills directory |
| `nodal skills [query] [--all]` | List or search available skills from `/.well-known/agent-skills/index.json` |
| `nodal search <query>` | Search 1,470+ capabilities across the Nodal Capability Registry |
| `nodal inspect <slug>` | Inspect provenance, Git commit SHA, SHA-256 digest, scopes, license, and dependencies |
| `nodal resolve <task>` | Decompose a natural-language task into an ordered capability execution plan |
| `nodal run <task>` | Resolve and execute a server-side capability run via `/api/v1/runs` |
| `nodal approve <runId> <approvalId> --email <email>` | Submit human-in-the-loop approval for a sensitive step (agents cannot self-approve) |
| `nodal login [--key <key> \| --name <name>]` | Authenticate with Nodal and save API key securely in `~/.nodal/credentials.json` (`0600`) |
| `nodal connect` | View upstream provider connection status (BYOK local env & managed connections) |
| `nodal doctor` | Run connectivity, version, and credential diagnostics against `nodal.sonnev.com` |

---

## Universal Skills Installer

Every skill installed via `nodal add <slug>` is fetched from Nodal's verified endpoint (`https://nodal.sonnev.com/.well-known/agent-skills/<slug>/SKILL.md`), hashed with SHA-256, and written to the native directory for your agent:

| Target (`-a` / `--agent`) | Local / Global Install Path |
| :--- | :--- |
| `claude-code` | `.claude/skills/<slug>/SKILL.md` (or `~/.claude/skills/...` with `-g`) |
| `cursor` | `.cursor/skills/<slug>/SKILL.md` |
| `windsurf` | `.windsurf/skills/<slug>/SKILL.md` |
| `cline` | `.clinerules/<slug>.md` |
| `vscode` | `.github/skills/<slug>/SKILL.md` |
| `antigravity` | `.agents/skills/<slug>/SKILL.md` (or `~/.gemini/antigravity/skills/...` with `-g`) |
| `codex`, `gemini-cli`, `universal` (default) | `.agents/skills/<slug>/SKILL.md` |

---

## MCP Bridge

For MCP hosts that support **Streamable HTTP** (Claude Web/Desktop Connectors, ChatGPT Connectors, Cursor, Claude Code, Windsurf), connect directly to:

```
https://nodal.sonnev.com/api/mcp
```

For hosts that require **stdio** transport (such as Claude Desktop local config), configure `@sonnevhq/nodal mcp`:

```json
{
  "mcpServers": {
    "nodal": {
      "command": "npx",
      "args": ["-y", "@sonnevhq/nodal", "mcp"],
      "env": {
        "NODAL_API_KEY": "nodal_live_..."
      }
    }
  }
}
```

---

## TypeScript SDK

Install `@sonnevhq/nodal` as a dependency to integrate Nodal discovery, skill installation, task resolution, and server-side execution directly in your TypeScript/Node.js applications:

```bash
npm install @sonnevhq/nodal
```

```typescript
import { NodalClient, installNodalSkill } from '@sonnevhq/nodal';

const nodal = new NodalClient({
  apiKey: process.env.NODAL_API_KEY, // Optional for public discovery
});

// 1. Search 1,470+ verified capabilities
const matches = await nodal.searchCapabilities('product requirements document');
console.log(matches.slice(0, 3).map((c) => c.slug));

// 2. Inspect provenance & dependencies
const skill = await nodal.inspectCapability('pm-prd-template');
console.log(skill.source.gitCommit, skill.source.contentDigestSha256);

// 3. Decompose & execute a multi-step task
const run = await nodal.runTask('Draft a PRD and prioritize features with RICE');
console.log(run.id, run.status, run.plan.steps);

// 4. Programmatically install a skill into Cursor
const installed = await installNodalSkill('pm-prd-template', { agent: 'cursor' });
console.log('Installed to:', installed.targetPath);
```

---

## Configuration & Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `NODAL_API_KEY` | *(optional)* | API key (`nodal_live_...`) for higher rate limits, managed connections, and metered runs. Generate one via `nodal login` or at [nodal.sonnev.com/console](https://nodal.sonnev.com/console). |
| `NODAL_ENDPOINT` | `https://nodal.sonnev.com` | Override the Nodal API base URL (useful for local development or private deployments). |

Credentials saved via `nodal login` are stored in `~/.nodal/credentials.json` with `0600` file permissions.

---

## Try It Right Now

Once you run `npx @sonnevhq/nodal init` (or connect `https://nodal.sonnev.com/api/mcp` in Claude, Cursor, Windsurf, or LobeHub), paste any of these into your assistant:

- **Product & Strategy**: *"Turn these 6 customer interview notes into a one-page PRD, a RICE-scored roadmap, and a stakeholder update."* (Routes to `pm-user-interview-synthesis`, `pm-prd-template`, `pm-stakeholder-update`)
- **Engineering & TDD**: *"Follow red-green-refactor TDD to implement this feature and run a council PR review before shipping."* (Routes to `mattpocock-tdd`, `tstack-council`, `tstack-ship`)
- **Token Compression**: *"Review this diff in caveman mode—cut filler, keep full technical accuracy."* (Routes to `caveman-caveman-review`, `caveman-caveman-compress`)
- **Reverse Engineering**: *"Analyze this legacy API/binary and produce a clean-room OpenAPI spec."* (Routes to `rea-reverse-engineer-anything`, `rea-api-contract-sync`)

---

## Pick Your Path

| Who you are | How to start | What you get |
| :--- | :--- | :--- |
| **Software Engineers** | `npx @sonnevhq/nodal init` | 1-line MCP setup + skills from Anthropic, Vercel, Google, Matt Pocock, TStack, Caveman, and LobeHub |
| **Product & Ops Teams** | `npx @sonnevhq/nodal add pm-prd-template` | 1,436+ PM Skills for PRDs, roadmaps, postmortems, lease/contract decoders, and regional packs |
| **Security & Platform** | `npx @sonnevhq/nodal resolve "<task>"` | REA reverse-engineering skills, human-in-the-loop approval gates, and deterministic execution plans |
| **Non-Technical Users** | [nodal.sonnev.com/agents](https://nodal.sonnev.com/agents) | 1-click connectors for Claude, ChatGPT, Web Console, and Telegram (`@nodalbysonnev_bot`) |

---

## Trust, Security & Privacy

- **Pinned Provenance**: Every skill is indexed with its exact Git commit SHA, SHA-256 content digest, and per-skill license (`Apache-2.0`, `MIT`, etc.).
- **Human-in-the-Loop Approvals**: Sensitive actions (deployments, external writes, destructive operations) pause for explicit human approval (`nodal approve`)—agents cannot self-approve.
- **Local-First & Zero Bloat**: Installed `SKILL.md` files are inert markdown on disk. Local credentials are stored in `~/.nodal/credentials.json` with `0600` permissions.

---

## Open-Core Architecture

This repository contains the **Apache-2.0 open-source client layer** (`@sonnevhq/nodal`):
- `src/index.ts` — CLI entrypoint & SDK barrel exports
- `src/client.ts` — Zero-dependency TypeScript SDK (`NodalClient`)
- `src/mcpBridge.ts` — Stdio-to-HTTP JSON-RPC 2.0 MCP bridge
- `src/skillsInstaller.ts` — Multi-agent `SKILL.md` installer with SHA-256 verification
- `src/initConfig.ts` — Automatic IDE & desktop MCP client configurator
- `src/authConfig.ts` — Local credential storage (`~/.nodal/credentials.json`)

The hosted registry, BM25/LLM resolution engine, SSRF-protected ingestion pipeline, OAuth connection vault, and metering runtime are operated by Sonnev at [https://nodal.sonnev.com](https://nodal.sonnev.com).

---

## Development

```bash
# Install dev dependencies
npm install

# Type-check & build TypeScript to dist/
npm run typecheck
npm run build

# Run CLI locally
node dist/index.js --help
node dist/index.js init --dry-run
```

---

## Non-Technical & Browser Access

Don't want to use a terminal?
- **1-Click Connect Hub**: [https://nodal.sonnev.com/agents](https://nodal.sonnev.com/agents)
- **Interactive Web Console**: [https://nodal.sonnev.com/console](https://nodal.sonnev.com/console)
- **Telegram AI Assistant**: [@nodalbysonnev_bot](https://t.me/nodalbysonnev_bot) & Mini App ([nodal.sonnev.com/tg](https://nodal.sonnev.com/tg))
- **Pricing & Nodal Credits**: [https://nodal.sonnev.com/pricing](https://nodal.sonnev.com/pricing)
- **Docs & Support**: [https://contact.sonnev.com/docs/nodal](https://contact.sonnev.com/docs/nodal)

---

## License

Licensed under the [Apache License, Version 2.0](./LICENSE).  
Copyright © 2026 [Sonnev](https://sonnev.com).
