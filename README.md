# Breakout Radar — Free Google Trends Breakout API, Remote MCP Server & AI Research Hub

[![Live Radar](https://img.shields.io/badge/Live%20Radar-www.qyqr.site-0f62fe?style=flat-square)](https://www.qyqr.site/en)
[![Remote MCP](https://img.shields.io/badge/Remote%20MCP-No%20API%20Key-0ea5e9?style=flat-square)](https://www.qyqr.site/en/developers)
[![Free JSON API](https://img.shields.io/badge/Free%20JSON%20API-OpenAPI%203.1-14b8a6?style=flat-square)](https://www.qyqr.site/openapi.json)
[![Offline Dev Tools](https://img.shields.io/badge/Offline%20Tools-14%20Flagship%20Apps-10b981?style=flat-square)](https://www.qyqr.site/en/tools)
[![Glama MCP](https://img.shields.io/badge/Glama-Verified%20MCP-8b5cf6?style=flat-square)](https://glama.ai/mcp/connectors/site.qyqr/breakout-global-trends-mcp)
[![Research Hub](https://img.shields.io/badge/Research%20Hub-seo.qyqr.site-6366f1?style=flat-square)](https://seo.qyqr.site/en/)

**Breakout Radar** is a free, zero-API-key **Google Trends Breakout tracker, public JSON API, and Remote MCP server** monitoring 7-day search surges (+500% / +1,000%) across 16 global markets (`US, GB, CA, AU, DE, FR, IT, JP, KR, IN, ID, BR, MX, PK, BD, NG`), paired with **14 handcrafted, zero-login, network-isolated offline browser developer & finance tools** and a bilingual SEO & AI GEO research hub.

> **Live Links & Machine-Readable Endpoints (CC BY 4.0 · $0 · No Key)**
> - **Free API & Remote MCP Docs**: https://www.qyqr.site/en/developers ([中文文档](https://www.qyqr.site/developers))
> - **Remote MCP Endpoint**: `https://www.qyqr.site/mcp` ([Discovery Manifest](https://www.qyqr.site/.well-known/mcp.json))
> - **Live JSON Feed & OpenAPI**: https://www.qyqr.site/api/geo/feed.json · [OpenAPI 3.1](https://www.qyqr.site/openapi.json) · [llms.txt](https://www.qyqr.site/llms.txt)
> - **Global Breakout Radar**: https://www.qyqr.site ([English](https://www.qyqr.site/en)) · **Free Tools**: https://www.qyqr.site/tools
> - **Bilingual Trend & GEO Research Hub**: https://seo.qyqr.site/en/ ([中文版](https://seo.qyqr.site/)) · **YouTube**: https://www.youtube.com/@eezzp

---

## Quick Start: Connect Remote MCP Server (Zero Key)

Add Breakout to **Claude Desktop, Cursor, Windsurf, or any MCP-compatible AI agent**:

```json
{
  "mcpServers": {
    "breakout": {
      "url": "https://www.qyqr.site/mcp",
      "transport": "streamable-http"
    }
  }
}
```

**Public Read-Only MCP Tools (`$0`, no auth):**
- `get_breakout_trends` — Filter latest +500% / +1,000% rising Google Trends by `region` (16 markets), `growth`, `hideNews`, and `limit`.
- `get_trend_detail` — Get regional surge breakdown, volume floor, related rising queries, and bilingual summary for any archived term.
- `list_free_tools` — Search Breakout's curated zero-login offline developer, AI, SEO, and finance calculators & guides.
- `breakout_sync_status` — Inspect snapshot date, collection timestamp, and 16-market coverage count.

### Quick Start: Free Public JSON API (`curl`)

```bash
# 1) Fetch structured 16-market breakout trends + live tools JSON feed
curl -s "https://www.qyqr.site/api/geo/feed.json" | jq '.topTrends[:5]'

# 2) Query +1,000% non-news rising terms directly via REST
curl -s "https://www.qyqr.site/api/board?hideNews=1&growth=1000&sort=volume&dir=desc"

# 3) Call Remote MCP over plain HTTP JSON-RPC 2.0
curl -s -X POST "https://www.qyqr.site/mcp" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_breakout_trends","arguments":{"region":"US","growth":1000,"limit":5}}}'
```

### Runnable Open-Source Examples & Agent Skills (`skills/` & `examples/`)

| Package / Example | Stack | What it does |
| --- | --- | --- |
| [**WorkBuddy / Agent Skill (`breakout-google-trends`)**](skills/breakout-google-trends/) | `SKILL.md` + Python 3 & Node 18+ (zero deps) | Drop-in free Google Trends Breakout skill (`rising`, `opportunities`, `lookup`, `domains`) for WorkBuddy, SkillHub, Claude Code, Cursor & Antigravity — `$0`, no API key |
| [Python Breakout Tracker](examples/python-breakout-tracker/) | Python 3 stdlib (zero deps) | Pulls live 16-market +500% / +1,000% breakouts into Markdown, CSV, or JSON |
| [Claude / Cursor MCP Opportunity Hunter](examples/mcp-opportunity-hunter/) | MCP + Node 20+ (zero deps) | Ready-to-paste MCP config, indie product-hunting prompt & runnable JSON-RPC demo |
| [n8n Daily Overseas Opportunity Report](examples/n8n-daily-opportunity-report/) | n8n Workflow JSON | Importable daily 09:00 workflow filtering non-news product demand for Slack/Email/Telegram |

---

## What It Does

### 1. 16-Market 7-Day Breakout Radar (`www.qyqr.site`)
- Tracks surging search terms reaching **500%+** and **1000%+** growth bands across 16 markets (`US, GB, CA, AU, DE, FR, IT, JP, KR, IN, ID, BR, MX, PK, BD, NG`).
- Identifies cross-market resonance terms spiking simultaneously in multiple countries.
- Pairs trend discovery with live **11-TLD RDAP domain availability checks** and structured demand evaluation.

### 2. Curated Zero-Login Offline Browser Tools (`www.qyqr.site/en/tools`)
Every flagship tool runs inside a `connect-src 'none'` network-isolated browser sandbox—no account, no server uploads, full English & Chinese support:

| Category | Tool (English) | 中文版 | What it solves |
| --- | --- | --- | --- |
| **AI & LLM** | [LLM Token Counter](https://www.qyqr.site/en/tools/llm-token-counter) | [中文](https://www.qyqr.site/tools/llm-token-counter) | Estimate tokens, context % & cost across GPT-4o, Claude, Gemini & DeepSeek |
| **AI & LLM** | [AI API Cost Calculator](https://www.qyqr.site/en/tools/ai-api-token-cost-calculator) | [中文](https://www.qyqr.site/tools/ai-api-token-cost-calculator) | Compare monthly/annual API budgets with prompt cache hit rates |
| **Developer** | [Cron Expression Builder & UTC Converter](https://www.qyqr.site/en/tools/cron-expression-builder) | [中文](https://www.qyqr.site/tools/cron-expression-builder) | Build 5-field POSIX cron, preview next 5 runs & GitHub Actions UTC YAML |
| **Developer** | [Unix Timestamp & Y2038 Converter](https://www.qyqr.site/en/tools/unix-timestamp-converter) | [中文](https://www.qyqr.site/tools/unix-timestamp-converter) | Auto-detect 10-digit s / 13-digit ms, world clocks & 32-bit Y2038 check |
| **Developer** | [RFC 9562 UUID v7 / v4 & Password Generator](https://www.qyqr.site/en/tools/uuid-password-generator) | [中文](https://www.qyqr.site/tools/uuid-password-generator) | Local Web Crypto CSPRNG batch UUID v7/v4, API tokens & NIST entropy audit |
| **Developer** | [Offline JWT Decoder & alg:none Inspector](https://www.qyqr.site/en/tools/jwt-decoder-inspector) | [中文](https://www.qyqr.site/tools/jwt-decoder-inspector) | Decode RFC 7519 header/payload offline with live `exp`/`iat` & security flags |
| **Developer** | [JSON Formatter, Validator & Path Query](https://www.qyqr.site/en/tools/json-formatter-validator) | [中文](https://www.qyqr.site/tools/json-formatter-validator) | Format, minify, sort keys A–Z, validate RFC 8259 syntax & extract dot-paths |
| **Developer** | [Regex Tester & Capture Group Playground](https://www.qyqr.site/en/tools/regex-tester-playground) | [中文](https://www.qyqr.site/tools/regex-tester-playground) | Test regex matches, `$1`/`$2` groups, replacements & copy JS/Python code |
| **Developer** | [UTF-8 Base64, Base64URL & URL Codec](https://www.qyqr.site/en/tools/base64-url-encoder-decoder) | [中文](https://www.qyqr.site/tools/base64-url-encoder-decoder) | Lossless UTF-8 Base64, JWT Base64URL & `encodeURIComponent` with byte overhead |
| **Developer** | [Offline Text, JSON & .env Diff Checker](https://www.qyqr.site/en/tools/diff-text-checker) | [中文](https://www.qyqr.site/tools/diff-text-checker) | Line-by-line LCS diff with ignore-whitespace/case & copyable unified patch |
| **Finance** | [Compound Interest & DCA Calculator](https://www.qyqr.site/en/tools/compound-interest-calculator) | [中文](https://www.qyqr.site/tools/compound-interest-calculator) | Nominal vs inflation-adjusted real purchasing power projections |
| **Finance** | [SaaS MRR Breakeven Planner](https://www.qyqr.site/en/tools/saas-mrr-breakeven-planner) | [中文](https://www.qyqr.site/tools/saas-mrr-breakeven-planner) | 12-month MRR curve, LTV, churn ceiling & AI variable cost margin |
| **SEO & Web** | [SEO Domain Opportunity Scorer](https://www.qyqr.site/en/tools/seo-domain-opportunity-scorer) | [中文](https://www.qyqr.site/tools/seo-domain-opportunity-scorer) | Weighted 4-axis domain & keyword viability scoring |
| **SEO & Web** | [Technical SEO & GEO Launch Checker](https://www.qyqr.site/en/tools/technical-seo-launch-checker) | [中文](https://www.qyqr.site/tools/technical-seo-launch-checker) | 8-point Google, Bing & AI Search pre-launch checklist |

### 3. Automated Bilingual SEO & GEO Research Hub (`seo.qyqr.site`)
- Continuously screens newly surging search terms for supply gaps, filters noise, and publishes structured bilingual research guides and daily search digests.
- Implements clean Schema.org structured data (`Dataset`, `Article`, `FAQPage`, `BreadcrumbList`) and IndexNow notifications.
- **Featured Pillar Guides**:
  - [Google Trends Breakout Keywords Guide](https://seo.qyqr.site/en/guides/google-trends-breakout-keywords-guide) ([中文版](https://seo.qyqr.site/guides/google-trends-breakout-keywords-guide))
  - [Trending Keyword RDAP Domain Research Playbook](https://seo.qyqr.site/en/guides/trending-keyword-domain-sniping-playbook) ([中文版](https://seo.qyqr.site/guides/trending-keyword-domain-sniping-playbook))
  - [GEO & AI Search Optimization Guide](https://seo.qyqr.site/en/guides/geo-seo-optimization-for-ai-search) ([中文版](https://seo.qyqr.site/guides/geo-seo-optimization-for-ai-search))
  - [16-Region Search Trends Arbitrage](https://seo.qyqr.site/en/guides/global-16-regions-search-trends-arbitrage) ([中文版](https://seo.qyqr.site/guides/global-16-regions-search-trends-arbitrage))

---

<!-- DAILY_SNAPSHOT_START -->

## Daily Snapshot — 2027-01-03

### Global Breakout Trends

| Search term | Markets | Growth band |
| --- | --- | --- |
| [resultado da mega da virada 2026](https://www.qyqr.site/trend/resultado%20da%20mega%20da%20virada%202026) | 1 | 1000%+ |
| [綾瀬はるか](https://www.qyqr.site/trend/%E7%B6%BE%E7%80%AC%E3%81%AF%E3%82%8B%E3%81%8B) | 1 | 1000%+ |
| [年末ジャンボ 当選番号](https://www.qyqr.site/trend/%E5%B9%B4%E6%9C%AB%E3%82%B8%E3%83%A3%E3%83%B3%E3%83%9C%20%E5%BD%93%E9%81%B8%E7%95%AA%E5%8F%B7) | 1 | 1000%+ |
| [大晦日](https://www.qyqr.site/trend/%E5%A4%A7%E6%99%A6%E6%97%A5) | 1 | 1000%+ |
| [día de año nuevo](https://www.qyqr.site/trend/d%C3%ADa%20de%20a%C3%B1o%20nuevo) | 1 | 1000%+ |
| [neujahr](https://www.qyqr.site/trend/neujahr) | 1 | 1000%+ |
| [andy cohen](https://www.qyqr.site/trend/andy%20cohen) | 1 | 1000%+ |
| [hari tahun baru](https://www.qyqr.site/trend/hari%20tahun%20baru) | 1 | 1000%+ |
| [happy new year](https://www.qyqr.site/trend/happy%20new%20year) | 8 | 1000%+ |
| [happy new year 2027](https://www.qyqr.site/trend/happy%20new%20year%202027) | 8 | 1000%+ |

### Free Interactive Tools

| Tool |
| --- |
| [Unix 时间戳转换器与全球多时区换算工具](https://www.qyqr.site/tools/unix-timestamp-converter) · [Unix Timestamp Converter, World Clock &amp; Y2038 Checker](https://www.qyqr.site/en/tools/unix-timestamp-converter) |
| [Base64、Base64URL 与 URL 编解码转换器](https://www.qyqr.site/tools/base64-url-encoder-decoder) · [UTF-8 Base64, Base64URL &amp; URL Encoder / Decoder](https://www.qyqr.site/en/tools/base64-url-encoder-decoder) |
| [UUID v4 / v7 与高强度随机密码批量生成器](https://www.qyqr.site/tools/uuid-password-generator) · [RFC 9562 UUID v7 &amp; v4 Generator + Strong Password Tool](https://www.qyqr.site/en/tools/uuid-password-generator) |
| [在线文本、JSON 与配置文件 Diff 差异对比工具](https://www.qyqr.site/tools/diff-text-checker) · [Offline Text, JSON &amp; .env Config Diff Checker](https://www.qyqr.site/en/tools/diff-text-checker) |
| [大模型 Token 计数器与上下文窗口测算器](https://www.qyqr.site/tools/llm-token-counter) · [LLM Token Counter — GPT-4o, Claude, Gemini &amp; DeepSeek Estimator](https://www.qyqr.site/en/tools/llm-token-counter) |
| [Cron 定时任务表达式生成器与执行时间预览](https://www.qyqr.site/tools/cron-expression-builder) · [Cron Expression Builder &amp; GitHub Actions UTC Converter](https://www.qyqr.site/en/tools/cron-expression-builder) |
| [JSON 在线格式化、压缩、校验与路径查询台](https://www.qyqr.site/tools/json-formatter-validator) · [JSON Formatter, Validator, Minifier &amp; Key Path Inspector](https://www.qyqr.site/en/tools/json-formatter-validator) |
| [正则表达式在线测试器、捕获组解析与模板库](https://www.qyqr.site/tools/regex-tester-playground) · [Regex Tester, Capture Group Inspector &amp; Cheat Sheet](https://www.qyqr.site/en/tools/regex-tester-playground) |
| [复利投资与定投收益计算器（含通胀购买力折算）](https://www.qyqr.site/tools/compound-interest-calculator) · [Compound Interest &amp; DCA Investment Calculator (Inflation-Adjusted)](https://www.qyqr.site/en/tools/compound-interest-calculator) |
| [JWT 令牌本地解码、声明解析与过期状态检查器](https://www.qyqr.site/tools/jwt-decoder-inspector) · [Offline JWT Decoder &amp; alg:none Security Claims Inspector](https://www.qyqr.site/en/tools/jwt-decoder-inspector) |
| [趋势词建站与域名机会评分器](https://www.qyqr.site/tools/seo-domain-opportunity-scorer) · [Trend Keyword Site &amp; Domain Opportunity Scorer](https://www.qyqr.site/en/tools/seo-domain-opportunity-scorer) |
| [独立开发 SaaS 订阅回本与 MRR 预测器](https://www.qyqr.site/tools/saas-mrr-breakeven-planner) · [Indie Developer SaaS Subscription Payback &amp; MRR Forecaster](https://www.qyqr.site/en/tools/saas-mrr-breakeven-planner) |

[Browse all 14 live tools (EN)](https://www.qyqr.site/en/tools) · [中文全部工具](https://www.qyqr.site/tools)

### Latest Bilingual Research Guides

| English guide | 中文标题 |
| --- | --- |
| [Base64 vs Base64URL &amp; UTF-8: 3 Steps to Fix btoa() Errors and JWT Padding](https://seo.qyqr.site/en/guides/base64-base64url-utf8-encoding-guide) | Base64 vs Base64URL 编码：3步解决中文 btoa 报错与 JWT 填充 |
| [Offline Text, JSON &amp; .env Diff Checker Guide: Compare Configs Without Leaks](https://seo.qyqr.site/en/guides/online-text-json-env-diff-guide) | 离线对比 .env 配置、JSON 与文案差异：为什么别把生产配置粘给云端 Diff 站？ |
| [Unix Timestamp Converter: Fix 10 vs 13-Digit &amp; 2038 Overflow](https://seo.qyqr.site/en/guides/unix-timestamp-y2038-timezone-guide) | Unix时间戳转换器：10位与13位换算+2038年溢出排查 |
| [RFC 9562 UUID v7 vs UUID v4: Why Database Primary Keys Are Moving to v7](https://seo.qyqr.site/en/guides/uuid-v7-vs-v4-rfc-9562-guide) | RFC 9562 UUID v7 对比 UUID v4：为什么数据库主键正在全面迁移到 v7？ |
| [Regex Tester Playground: 3 Steps, 10 Minutes, Zero Guesswork](https://seo.qyqr.site/en/guides/regex-tester-playground-guide-e6b64faadd6e) | 正则测试器3大场景：零基础10分钟上手在线工具 |

### Rising Search Opportunities & Multi-Surface Matrix

| Target query | Resources |
| --- | --- |
| unix timestamp converter y2038 | [Live Tool / Radar](https://www.qyqr.site/tools/unix-timestamp-converter) · [Deep Dive](https://seo.qyqr.site/en/guides/unix-timestamp-y2038-timezone-guide) · [YouTube](https://youtu.be/__LqIqVo5Hs) |
| base64 vs base64url utf8 encoder | [Live Tool / Radar](https://www.qyqr.site/tools/base64-url-encoder-decoder) · [Deep Dive](https://seo.qyqr.site/en/guides/base64-base64url-utf8-encoding-guide) · [YouTube](https://youtu.be/EzbelmhWSpA) |
| rfc 9562 uuid v7 vs v4 generator | [Live Tool / Radar](https://www.qyqr.site/tools/uuid-password-generator) · [Deep Dive](https://seo.qyqr.site/en/guides/uuid-v7-vs-v4-rfc-9562-guide) · [YouTube](https://youtu.be/YmHEDhtP0RI) |

Explore: [Daily Digest (2027-01-03)](https://seo.qyqr.site/en/digest/2027-01-03) · [中文日报](https://seo.qyqr.site/digest/2027-01-03) · [Free API & MCP](https://www.qyqr.site/en/developers) · [All Tools (EN)](https://www.qyqr.site/en/tools) · [Trend Studio](https://www.qyqr.site/en/studio)

<!-- DAILY_SNAPSHOT_END -->

---

## System Architecture

```mermaid
flowchart LR
  GT["Google Trends<br/>16 Global Markets (7d)"] --> RADAR["Breakout Radar<br/>www.qyqr.site"]
  RADAR --> TOOLS["Interactive Micro-Tools<br/>www.qyqr.site/tools"]
  RADAR --> SEO["24h Bilingual SEO & GEO Hub<br/>seo.qyqr.site"]
  RADAR --> VIDEO["Daily 1080p Video Briefings<br/>ZH / EN Automated Pipeline"]
  SEO --> INDEX["Search Engines & AI Search<br/>Sitemap + Schema.org + IndexNow"]
```

---

## 中文简介

**Breakout 全球热词雷达** 是一套面向独立开发者与增长研究者的全自动搜索趋势发现系统，覆盖以下三层闭环：

1. **全球 16 国 7 天热词飙升榜（[www.qyqr.site](https://www.qyqr.site)）**：自动归档全球 16 个核心市场达到 500%+ / 1000%+ 增长档位的新兴搜索词，支持跨国共振追踪、实时 11 种后缀 RDAP 域名查询与免费交互工具站（[www.qyqr.site/tools](https://www.qyqr.site/tools)）。
2. **24 小时双语 AI SEO & GEO 趋势研究站（[seo.qyqr.site](https://seo.qyqr.site)）**：基于供给空白评估自动筛选高价值长尾趋势，生成结构化中英双语研报与每日搜索日报，完整支持 Schema.org（`Dataset` / `Article` / `FAQPage`）与 IndexNow 主动推送。
3. **每日双语 1080p 趋势简报视频**：自动聚合每日科技飙升榜、跨国共振热词与工具/域名观察，生成中英双语高清日报视频。

> 注：本仓库为公开项目文档与产品入口展示页，线上服务源码保留在私有仓库中维护。
