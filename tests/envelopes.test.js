import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { validateEnvelopes } from "../scripts/validate-envelopes.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

describe("BRVI Customer Agent Envelopes (Plane B)", () => {
  it("validates both edgar-customer and compliance-customer packs with zero secrets or leaks", () => {
    const res = validateEnvelopes(ROOT);
    assert.equal(res.packs, 2);
    assert.ok(res.agents >= 7);
    assert.ok(res.skills >= 4);
  });

  it("supports public and private Ollama dry-run launch modes", () => {
    const pub = execFileSync("bash", ["scripts/run-envelope.sh", "edgar-customer", "--mode", "public", "--dry-run"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.ok(pub.includes("claude --plugin-dir"));
    assert.ok(pub.includes("packs/edgar-customer"));

    const priv = execFileSync("bash", ["scripts/run-envelope.sh", "compliance-customer", "--mode", "ollama", "--dry-run"], {
      cwd: ROOT,
      encoding: "utf8",
      env: { ...process.env, OLLAMA_MODEL: "qwen3.5" },
    });
    assert.ok(priv.includes("mode=ollama"));
    assert.ok(priv.includes("--model qwen3.5"));
  });
});
