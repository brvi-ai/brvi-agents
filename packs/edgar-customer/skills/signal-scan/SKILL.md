---
name: signal-scan
description: Run a cited daily scan of material SEC filings, insider clusters, and federal contract awards for a ticker list or watchlist.
---

# Signal Scan

1. Confirm target tickers or read `list_watchlists`.
2. Call `query_events`, `get_insider_scorecard`, `get_pattern_signals`, and `query_federal_contracts` for the requested window.
3. Output a scannable table ranked by materiality with exact filing form, date, dollar amount, and accession reference.
4. Highlight any recommended follow-up alert rules (do not create them without approval).
