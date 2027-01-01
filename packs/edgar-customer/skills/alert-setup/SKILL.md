---
name: alert-setup
description: Preview and safely configure BRVI EDGAR alert subscriptions and watchlists with human-in-the-loop confirmation.
---

# Alert Setup (HITL)

1. Read `list_subscriptions`, `list_watchlists`, and `list_notification_channels`.
2. Draft the proposed subscription/watchlist rule and preview the payload via `preview_notification_card`.
3. Present the exact diff (entities, event types, thresholds, target channel) and wait for explicit user approval.
4. Only after confirmation, call `create_subscription`, `update_subscription`, `delete_subscription`, or `create_watchlist`.
5. Optionally call `test_subscription` if requested and report delivery status.
