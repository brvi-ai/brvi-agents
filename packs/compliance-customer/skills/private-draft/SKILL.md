---
name: private-draft
description: Generate a redacted, draft-only compliance response using the customer-hosted private LLM with policy pre-check.
---

# Private Draft Response

1. Call `get_agent_policy` to verify private-LLM status and confirm public-LLM blocklist is active.
2. Pull relevant regulatory citations via `search_rules`.
3. Call `draft_response` with a grounded prompt containing only necessary redacted context.
4. Label output `DRAFT — Requires Compliance Officer Approval` and attach cited rule references.
