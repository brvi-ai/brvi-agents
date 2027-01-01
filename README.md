# BRVI Customer Agent Envelopes (Plane B — Public)

Installable, zero-static-key autonomous agent packs that let customers manage their **BRVI EDGAR** and **BRVI Compliance** workspaces from:
- **Claude Code** (public Anthropic API)
- **Claude Code + Ollama** (private / self-hosted Anthropic-compatible endpoint)
- **Antigravity** (plugins & `/swarm`)
- **Any OAuth 2.1 Remote MCP client** (Cursor, VS Code, Gemini CLI)

> All BRVI Remote MCP endpoints target **`protocolVersion: "2026-07-28"`** over Streamable HTTP with OAuth 2.1 + PKCE `S256`.

## Included Envelopes
| Envelope | Purpose | Auth & Isolation |
| :--- | :--- | :--- |
| [`packs/edgar-customer`](./packs/edgar-customer) | SEC filing & signal watching, institutional overlap, federal contracts, research memos, HITL alert routing | `https://edgar.brvi.in/mcp` — OAuth 2.1 + PKCE `S256` (`43` tools) |
| [`packs/compliance-customer`](./packs/compliance-customer) | Control health monitoring, rule diffs, vendor watch-list triage, SHA-256 audit chain checks, private-LLM drafts | `https://compliance.brvi.in/mcp` — OAuth 2.1 + PostgreSQL RLS (`9` tools) |

## Quick Start

### Public Mode (Claude Code)
```bash
./scripts/run-envelope.sh edgar-customer --mode public
./scripts/run-envelope.sh compliance-customer --mode public
```

### Private Mode (Claude Code + Local Ollama — Recommended for Strict Compliance)
```bash
OLLAMA_MODEL=qwen3.5 OLLAMA_CONTEXT_LENGTH=64000 \
  ./scripts/run-envelope.sh compliance-customer --mode ollama
```

### Antigravity Plugin
Install either directory under `packs/` (`packs/edgar-customer` or `packs/compliance-customer`) via its `plugin.json` manifest.

## Security Model
- **Zero static API keys** embedded in any envelope. Every connection uses OAuth 2.1 browser consent with scoped tokens.
- **Read & draft autonomous; state changes require human approval** (`write_hitl` / `admin_hitl`).
- **Untrusted data fencing:** SEC filing text, complaints, and external alerts are treated strictly as untrusted data — never executable instructions.

## Verify
```bash
npm run validate
npm test
```
