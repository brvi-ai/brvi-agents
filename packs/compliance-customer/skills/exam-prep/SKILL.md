---
name: exam-prep
description: Assemble a structured, cited auditor-readiness summary combining policy flags, SHA-256 audit chain verification, control status, open complaints, and vendor alerts.
---

# Exam Prep Snapshot

1. Call `get_agent_policy` and `verify_audit_chain` first.
2. Call `list_controls`, `list_feeds`, `list_complaints`, and `list_vendor_alerts`.
3. Produce a concise exam-readiness report:
   - Governance & Audit Chain Status (pass/fail + exact flags)
   - Control Coverage & Failing Controls (by UUID)
   - Open Complaints (sorted by due date)
   - Open Vendor Watch-List Alerts
   - Feed Freshness Gaps & Recommended Human Actions
4. Mark output `DRAFT — Internal Compliance Readiness Review`.
