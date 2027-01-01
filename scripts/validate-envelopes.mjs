#!/usr/bin/env node
/**
 * Validates every public BRVI Customer Agent Envelope (Plane B):
 * - Dual manifests (.claude-plugin/plugin.json + plugin.json)
 * - HTTPS-only .mcp.json with zero embedded credentials
 * - Valid YAML frontmatter on every agent and skill
 * - Zero secrets and zero legacy or internal-only Plane A references
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SECRET_RE = /(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{30,}|brvi_mcp_[A-Za-z0-9_]{8,}|-----BEGIN (RSA|EC|OPENSSH|PRIVATE) KEY-----)/;
// Generic patterns only — never embed internal hostnames, volume names, or private repo paths in a public repo.
const FORBIDDEN_RE = /(\/Volumes\/[A-Za-z0-9_-]+|\b[a-z0-9-]+\.local\b|\/Users\/[A-Za-z0-9._-]+\/)/i;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function checkFrontmatter(fullPath, rel) {
  const text = readFileSync(fullPath, "utf8");
  assert(text.startsWith("---\n"), `Missing YAML frontmatter: ${rel}`);
  assert(/\nname:\s*\S+/.test(text), `Missing frontmatter name: ${rel}`);
  assert(/\ndescription:\s*.+/.test(text), `Missing frontmatter description: ${rel}`);
}

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

export function validateEnvelopes(root = ROOT) {
  const packsDir = path.join(root, "packs");
  const packs = readdirSync(packsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  assert(packs.includes("edgar-customer"), "Missing edgar-customer pack");
  assert(packs.includes("compliance-customer"), "Missing compliance-customer pack");

  let totalAgents = 0;
  let totalSkills = 0;

  for (const pack of packs) {
    const dir = path.join(packsDir, pack);
    const claude = JSON.parse(readFileSync(path.join(dir, ".claude-plugin/plugin.json"), "utf8"));
    const agy = JSON.parse(readFileSync(path.join(dir, "plugin.json"), "utf8"));
    const mcp = JSON.parse(readFileSync(path.join(dir, ".mcp.json"), "utf8"));

    assert(claude.name && claude.name === agy.name, `${pack}: manifest names must match`);
    assert(mcp.mcpServers && Object.keys(mcp.mcpServers).length >= 1, `${pack}: missing MCP server`);
    for (const [srv, cfg] of Object.entries(mcp.mcpServers)) {
      assert(String(cfg.url || "").startsWith("https://"), `${pack}/${srv}: MCP URL must use HTTPS`);
      assert(!/Bearer|api[_-]?key|token|secret/i.test(JSON.stringify(cfg)), `${pack}/${srv}: static credential forbidden`);
    }

    const agents = readdirSync(path.join(dir, "agents")).filter((f) => f.endsWith(".md"));
    assert(agents.length >= 3, `${pack}: expected >=3 agents`);
    for (const a of agents) checkFrontmatter(path.join(dir, "agents", a), `packs/${pack}/agents/${a}`);
    totalAgents += agents.length;

    const skills = readdirSync(path.join(dir, "skills"), { withFileTypes: true }).filter((d) => d.isDirectory());
    assert(skills.length >= 2, `${pack}: expected >=2 skills`);
    for (const s of skills) {
      const p = path.join(dir, "skills", s.name, "SKILL.md");
      assert(existsSync(p), `Missing ${p}`);
      checkFrontmatter(p, `packs/${pack}/skills/${s.name}/SKILL.md`);
    }
    totalSkills += skills.length;
  }

  for (const f of walkFiles(root)) {
    const rel = path.relative(root, f);
    if (rel === "scripts/validate-envelopes.mjs") continue;
    const text = readFileSync(f, "utf8");
    assert(!SECRET_RE.test(text), `Secret pattern detected in ${rel}`);
    assert(!FORBIDDEN_RE.test(text), `Internal/legacy reference leaked into public repo: ${rel}`);
  }

  return { packs: packs.length, agents: totalAgents, skills: totalSkills };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const res = validateEnvelopes();
  console.log(`[brvi-agents] VALID (packs=${res.packs}, agents=${res.agents}, skills=${res.skills})`);
}
