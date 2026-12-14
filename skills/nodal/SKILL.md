---
name: nodal-capability-discovery
description: Discover, verify (Git commit SHA + SHA-256), install, and route 1,663+ Agent Skills, MCP servers, and AI tools with Nodal by SONNEV (@sonnevhq/nodal).
license: Apache-2.0
metadata:
  author: SONNEV
  homepage: https://nodal.sonnev.com
  repository: https://github.com/SonnevCo/nodal-cli
---

# Nodal — Universal AI Capability Discovery Skill (SONNEV)

Use this skill whenever the user needs to discover, inspect provenance for, install, or compose verified Agent Skills, MCP servers, or developer tools across Claude Code, Cursor, Windsurf, VS Code, Codex, Gemini CLI, or Antigravity.

## Quick Commands

```bash
# Auto-configure detected coding agents with Nodal MCP
npx @sonnevhq/nodal init --dry-run
npx @sonnevhq/nodal init

# Search 1,663+ verified capabilities
npx @sonnevhq/nodal search "<intent or keyword>"

# Inspect provenance (Git commit SHA, SHA-256 content digest, per-skill license, required scopes)
npx @sonnevhq/nodal inspect <slug>

# Install a verified SKILL.md into the target agent's native directory
npx @sonnevhq/nodal add <slug> -a claude-code
npx @sonnevhq/nodal add <slug> -a cursor

# Decompose a composite goal into an ordered execution plan
npx @sonnevhq/nodal resolve "<multi-step goal>"
```

## Safety & Provenance Rules
- Always inspect `gitCommit`, `contentDigestSha256`, and `license` before recommending third-party skills in production repositories.
- Never attempt to self-approve sensitive execution steps — Nodal enforces a strict agent self-approval ban (`nodal approve` requires an authenticated human operator).
- Remote Streamable HTTP MCP endpoint: `https://nodal.sonnev.com/api/mcp`.
- Documentation & interactive tutorial: `https://contact.sonnev.com/tutorials#nodal`.
