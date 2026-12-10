<p align="center">
  <a href="https://nodal.sonnev.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.svg" />
      <img alt="@sonnevhq/nodal — One Connection for Every AI Capability, Skill and MCP" src="assets/hero-dark.svg" width="100%" />
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@sonnevhq/nodal"><img src="https://img.shields.io/npm/v/@sonnevhq/nodal?style=flat-square&label=npm%20%40sonnevhq%2Fnodal&labelColor=181818&color=F9EAD6" alt="npm version" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-7FC8A0?style=flat-square&labelColor=181818" alt="License: Apache-2.0" /></a>
  <a href="https://nodal.sonnev.com/agents"><img src="https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20Stdio-F5F1EA?style=flat-square&labelColor=181818" alt="MCP Support" /></a>
  <a href="https://lobehub.com/mcp/sonnevco-nodal-cli"><img src="https://lobehub.com/badge/mcp/sonnevco-nodal-cli" alt="LobeHub MCP Badge" /></a>
</p>

<p align="center">
  <a href="https://rapidlaunches.com/launch/nodal" rel="nofollow" target="_blank"><img src="https://rapidlaunches.com/badge/nodal.svg?kind=verified&amp;shape=outline&amp;mode=light&amp;size=s&amp;v=2" alt="Verified on Rapid Launches" width="188" height="40" loading="lazy" decoding="async" /></a>
</p>

<p align="center">
  <a href="#30-second-quickstart">Quickstart</a> ·
  <a href="#cli-reference">CLI Reference</a> ·
  <a href="#universal-skills-installer">Skills Installer</a> ·
  <a href="#mcp-bridge">MCP Bridge</a> ·
  <a href="#typescript-sdk">TypeScript SDK</a> ·
  <a href="#more-by-sonnev">More by SONNEV</a>
</p>

---

**One connection for every AI capability, skill, and MCP.**

AI engineers shouldn't have to wire dozens of fragmented MCP servers, proprietary skill CLIs, and brittle API wrappers. **`@sonnevhq/nodal`** connects your coding agent, IDE, or TypeScript app to **1,663+ verified Agent Skills, MCP servers, and CLI tools** pinned by Git commit SHA, SHA-256 content digest, and per-skill license verification—plus **460+ curated AI tools** on [nodal.sonnev.com](https://nodal.sonnev.com).

<p align="center">
  <img src="assets/cli-demo.svg" alt="Animated Nodal CLI demo showing nodal init, nodal add, and nodal resolve" width="100%" />
</p>

---

## 30-Second Quickstart

### 1. Auto-Configure Your Coding Agents & IDEs

```bash
npx @sonnevhq/nodal init
```

Automatically detects **Claude Desktop**, **Claude Code**, **Cursor**, **Windsurf**, and **VS Code**, writes `nodal.config.json`, and configures the Nodal MCP connection. Pass `--dry-run` to preview changes without touching files.

### 2. Install Any Verified Skill Locally

```bash
# Universal install (.agents/skills/<slug>/SKILL.md)
npx @sonnevhq/nodal add zrea-reverse-engineer
npx @sonnevhq/nodal add pm-prd-template

# Target a specific agent or IDE
npx @sonnevhq/nodal add zrea-mcp -a claude-code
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
| `nodal search <query>` | Search 1,663+ capabilities across the Nodal Capability Registry |
| `nodal inspect <slug>` | Inspect provenance, Git commit SHA, SHA-256 digest, scopes, license, and dependencies |
| `nodal resolve <task>` | Decompose a natural-language task into an ordered capability execution plan |
| `nodal run <task>` | Resolve and execute a server-side capability run via `/api/v1/runs` |
| `nodal approve <runId> <approvalId> --email <email>` | Submit human-in-the-loop approval for a sensitive step (agents cannot self-approve) |
| `nodal login [--key <key> \| --name <name>]` | Authenticate with Nodal and save API key securely in `~/.nodal/credentials.json` (`0600`) |
| `nodal connect` | View upstream provider connection status (BYOK local env & managed connections) |
| `nodal doctor` | Run connectivity, version, and credential diagnostics against `nodal.sonnev.com` |

---

## Universal Skills Installer

Every skill installed via `nodal add <slug>` is fetched from Nodal's verified endpoint (`https://nodal.sonnev.com/.well-known/agent-skills/<slug>/SKILL.md`), hashed with SHA-256, and written to your agent's native directory:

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

```text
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

Zero-dependency typed `NodalClient` built on native Node.js `fetch` (`>= 18`):

```bash
npm install @sonnevhq/nodal
```

```typescript
import { NodalClient, installNodalSkill } from "@sonnevhq/nodal";

const nodal = new NodalClient({
  apiKey: process.env.NODAL_API_KEY, // Optional for public discovery
});

// 1. Search 1,663+ verified capabilities
const matches = await nodal.searchCapabilities("reverse engineering mcp");
console.log(matches.slice(0, 3).map((c) => c.slug));

// 2. Inspect provenance & digests
const skill = await nodal.inspectCapability("zrea-reverse-engineer");
console.log(skill.source.gitCommit, skill.source.contentDigestSha256);

// 3. Decompose & execute a multi-step task
const run = await nodal.runTask("Draft a PRD and prioritize features with RICE");
console.log(run.id, run.status, run.plan.steps);

// 4. Programmatically install a skill into Cursor
const installed = await installNodalSkill("zrea-reverse-engineer", { agent: "cursor" });
console.log("Installed to:", installed.targetPath);
```

---

## Try It Right Now

Once you run `npx @sonnevhq/nodal init` (or connect `https://nodal.sonnev.com/api/mcp`), try any of these prompts in your assistant:

- **Reverse Engineering & Clean-Room Parity**: *"Fingerprint this Electron app, map its IPC channels under a 1,500-token budget, and generate a clean-room OpenAPI 3.1 spec."* → Routes to `zrea-mcp`, `zrea-reverse-engineer`, `zrea-clean-room`
- **Product & Strategy**: *"Turn these 6 customer interview notes into a one-page PRD, a RICE-scored roadmap, and a stakeholder update."* → Routes to `pm-user-interview-synthesis`, `pm-prd-template`, `pm-stakeholder-update`
- **Engineering & TDD**: *"Follow red-green-refactor TDD to implement this feature and run a council PR review before shipping."* → Routes to `mattpocock-tdd`, `tstack-council`, `tstack-ship`
- **Token Compression**: *"Review this diff in caveman mode—cut filler, keep full technical accuracy."* → Routes to `caveman-caveman-review`, `caveman-caveman-compress`

---

## Pick Your Path

| Who you are | How to start | What you get |
| :--- | :--- | :--- |
| **Software Engineers** | `npx @sonnevhq/nodal init` | 1-line MCP setup + verified skills from SONNEV (ZREA, Gate), Anthropic, Vercel, Google, Matt Pocock, TStack, Caveman, and LobeHub |
| **Security & Reverse Engineers** | `npx @sonnevhq/nodal add zrea-reverse-engineer` | ZREA's 5-tool MCP (`2,154 B`), clean-room spec verification, and human-in-the-loop approval gates |
| **Product & Ops Teams** | `npx @sonnevhq/nodal add pm-prd-template` | 1,436+ PM Skills for PRDs, roadmaps, postmortems, and contract/lease decoders |
| **Zero-Terminal Users** | [nodal.sonnev.com/agents](https://nodal.sonnev.com/agents) | 1-click connectors for Claude, ChatGPT, Web Console, and Telegram (`@nodalbysonnev_bot`) |

---

## Trust, Security & Open-Core Architecture

- **Pinned Provenance**: Every skill is indexed with its exact Git commit SHA, SHA-256 content digest, and per-skill license (`Apache-2.0`, `MIT`, etc.).
- **Human-in-the-Loop Approvals**: Sensitive actions pause for explicit human approval (`nodal approve`)—agents cannot self-approve.
- **Local-First Credentials**: Installed `SKILL.md` files are inert markdown on disk. API keys saved via `nodal login` live in `~/.nodal/credentials.json` with `0600` permissions.
- **Open-Source Client (`Apache-2.0`)**: `src/index.ts`, `src/client.ts`, `src/mcpBridge.ts`, `src/skillsInstaller.ts`, `src/initConfig.ts`, `src/authConfig.ts`. The hosted registry, BM25/LLM resolver, SSRF-protected ingestion pipeline, and OAuth vault run at [nodal.sonnev.com](https://nodal.sonnev.com).

| Environment Variable | Default | Description |
| :--- | :--- | :--- |
| `NODAL_API_KEY` | *(optional)* | API key (`nodal_live_...`) for higher rate limits, managed connections, and metered runs ([nodal.sonnev.com/console](https://nodal.sonnev.com/console)). |
| `NODAL_ENDPOINT` | `https://nodal.sonnev.com` | Override the Nodal API base URL for local development or private deployments. |

---

## Documentation & Browser Access

- **1-Click Connect Hub:** [nodal.sonnev.com/agents](https://nodal.sonnev.com/agents)
- **Interactive Web Console:** [nodal.sonnev.com/console](https://nodal.sonnev.com/console)
- **Interactive Tutorial:** [contact.sonnev.com/tutorials#nodal](https://contact.sonnev.com/tutorials#nodal)
- **Telegram Assistant & Mini App:** [@nodalbysonnev_bot](https://t.me/nodalbysonnev_bot) · [nodal.sonnev.com/tg](https://nodal.sonnev.com/tg)
- **Docs, FAQ & Legal:** [contact.sonnev.com/docs/nodal](https://contact.sonnev.com/docs/nodal) · [Privacy](https://contact.sonnev.com/legal/privacy#nodal) · [Terms](https://contact.sonnev.com/legal/terms#nodal)

---

## More by SONNEV

| Product | Description | Link |
| :--- | :--- | :--- |
| **ZREA** | Zero-bloat reverse-engineering engine — 5-tool MCP (`2,154 B`), universal `SKILL.md`, SQLite cache & clean-room parity verifier (MIT OSS) | [zrea.sonnev.com](https://zrea.sonnev.com) · [GitHub](https://github.com/SonnevCo/zrea) |
| **Gate** | Deterministic execution barrier, OAuth 2.1 MCP gateway & Ed25519 audit ledger for autonomous AI agents | [gate.sonnev.com](https://gate.sonnev.com) · [GitHub](https://github.com/SonnevCo/gate-sdk) |
| **Ghostwriter** | Strategic communication & negotiation engine with voice calibration and human-in-the-loop sending | [ghostwriter.sonnev.com](https://ghostwriter.sonnev.com) |
| **Messiah** | Personal AI assistant on Telegram (`@usemessiah_bot`) and mobile with 1,000+ OAuth apps and one-tap Approve/Deny gates | [messiah.sonnev.com](https://messiah.sonnev.com) |
| **ScaleWithMotion** | High-retention video production studio & AI Shorts repurposing pipeline | [scalewithmotion.sonnev.com](https://scalewithmotion.sonnev.com) |
| **Campwork** | Curated university student freelance marketplace with milestone escrow | [campwork.site](https://campwork.site) |

---

<p align="center">
  Built and maintained by <a href="https://sonnev.com"><strong>SONNEV</strong></a> (<a href="https://github.com/SonnevCo">@SonnevCo</a> · <a href="https://x.com/sonnevhq">@sonnevhq</a>) · Maintainer: <a href="https://github.com/some1-ops">@some1-ops</a><br/>
  <sub>Apache-2.0 License © 2026 SONNEV</sub>
</p>
