# n8n Daily Overseas Opportunity Report Workflow

Import `workflow.json` directly into **n8n** to run a zero-key daily overseas Google Trends demand monitor.

## What It Does
1. Triggers daily at `09:00` via **Schedule Trigger**.
2. Calls `GET https://www.qyqr.site/api/geo/feed.json` (free, no API key, CC BY 4.0).
3. Filters out sports/weather/entertainment noise, scores tool/AI/cross-market breakout terms, and outputs `markdownReport` + structured `picks[]` ready to wire into **Slack**, **Telegram**, **Discord**, **Notion**, or **Email** nodes.

## Setup
1. In n8n, open **Workflows → Import from File** and select `workflow.json`.
2. Attach your preferred notification node (Slack / Discord / Email / Feishu) to **Filter & Format Opportunity Digest** using `{{ $json.markdownReport }}`.
3. Activate the workflow.
