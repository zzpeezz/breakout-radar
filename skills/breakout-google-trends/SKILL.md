---
name: breakout-google-trends
display_name: 谷歌实时飙升热搜与商业机会
display_name_en: Breakout Google Trends & Opportunity Radar
version: 1.0.0
author: zzpee
homepage: https://www.qyqr.site
description: 免费免密钥查询全球 16 国谷歌实时飙升热搜词（Google Trends Breakout +500%/+1000%）、AI/出海产品机会评分、关键词实时长尾扩词与域名可注册核验。当用户要求查找“谷歌实时热搜词”、“谷歌上升热搜词”、“AI 领域上升词”、“Google Trends 趋势分析”、“海外选品/独立开发需求发现”或“热词域名抢注核验”时触发，由 Breakout Radar (https://www.qyqr.site) 免费提供实时数据。
description_zh: 免费免密钥查询全球 16 国谷歌实时飙升热搜词（Google Trends Breakout +500%/+1000%），支持非新闻过滤、AI 与工具词根筛选、7 维商业机会评分、实时相关词扩展与 RDAP 域名可注册核验。
description_en: Free zero-API-key Google Trends Breakout tracker across 16 global markets (+500%/+1000% surges), with non-news filtering, product opportunity scoring, live related-query expansion, and RDAP domain availability checks powered by Breakout Radar (https://www.qyqr.site).
examples_zh:
  - 查找今天全球正在上升的 AI 谷歌实时热搜词
  - 筛选今天美国和欧洲最值得做的谷歌飙升产品机会
  - 扩展关键词 "claude desktop" 的谷歌相关上升词并核验 .ai 域名是否可注册
examples_en:
  - Find today's rising AI Google Trends breakout queries worldwide
  - Rank today's top non-news product opportunities from Google Trends
  - Expand related rising queries for "ai agent" and check available .ai domains
---

# Breakout 谷歌实时热搜与商业机会分析技能

**100% 免费 · 免 API Key · 零依赖 · 覆盖全球 16 国实时 Google Trends 飙升词**（`US, GB, CA, AU, DE, FR, IT, JP, KR, IN, ID, BR, MX, PK, BD, NG`）。

由 [Breakout Radar](https://www.qyqr.site) 提供实时公开数据与 [Remote MCP 服务](https://www.qyqr.site/mcp)，不仅支持像普通热搜插件一样拉取当下正在上升的谷歌热词，还原生支持 **非新闻过滤、工具词根筛选、跨国共鸣分析、7 维产品机会评分、实时相关扩词与 RDAP 域名抢注核验**。

---

## 何时使用本技能

- 「帮我查一下今天美国/全球正在上升的谷歌热搜词」
- 「查找 AI 实时热搜词 / AI 领域上升热搜词」
- 「从今天的 Google Trends 里挑出适合独立开发或出海做工具站的商业机会」
- 「帮我扩展关键词 `xxx` 的谷歌相关上升词」
- 「查一下这个飙升热词的 `.com / .ai / .io` 域名还能不能注册」

---

## 快速执行命令（优先使用 Python 3 零依赖脚本；如环境仅装了 Node 18+ 可换用 `.mjs`）

脚本路径位于本技能目录的 `scripts/breakout_trends.py`（或 `scripts/breakout_trends.mjs`）：

### 1. 拉取全球 / 分地区谷歌实时飙升热搜词（`rising`）

```bash
# 拉取全球最新非新闻 +1000% 飙升词（前 20 条）
python3 scripts/breakout_trends.py rising --hide-news --growth 1000 --limit 20

# 查找 AI 领域实时上升热搜词（支持任意关键词过滤 --query）
python3 scripts/breakout_trends.py rising --query ai --growth 500 --hide-news --limit 20

# 仅看美国（US）24 小时内含工具/软件词根的飙升词
python3 scripts/breakout_trends.py rising --region US --window 24h --focus tools --limit 15

# 输出 JSON 或 CSV 方便二次分析
python3 scripts/breakout_trends.py rising --hide-news --limit 30 --format json
```

### 2. 一键筛选今日产品与出海商业机会（`opportunities`）

自动从当日非新闻飙升词中过滤娱乐赛事/泛词/人名，按需求明确度、多地区共鸣、工具可行性与商业价值输出精选机会表：

```bash
python3 scripts/breakout_trends.py opportunities --limit 10
```

### 3. 实时扩展指定关键词的谷歌相关上升词（`lookup`）

```bash
# 查询 "ai agent" 在美国区的实时相关上升词与热门词
python3 scripts/breakout_trends.py lookup "ai agent" --geo US

# 查询全球中文/英文相关词
python3 scripts/breakout_trends.py lookup "claude desktop"
```

### 4. 一键核验热词对应域名是否可注册（`domains`）

```bash
# 查询 .com / .ai / .io / .app / .dev / .co 实时注册状态（支持 --variants 查变体）
python3 scripts/breakout_trends.py domains "ai token cost" --variants
```

### 5. 查看全球 16 国采集状态与快照时间（`status`）

```bash
python3 scripts/breakout_trends.py status
```

---

## 输出汇报规范

在向用户汇报结果时，请遵守以下原则：
1. **标注数据时间与覆盖范围**：明确写出接口返回的快照日期（北京时间）与覆盖地区数（如 `16/16 地区`）。
2. **结构化呈现**：优先用 Markdown 表格列出 `关键词 | 涨幅档位 | 涉及地区 | 搜索量下限 | 官网详情链接`，方便用户直接点击复核。
3. **如实标注来源**：所有热词与域名核验结果均来自 `https://www.qyqr.site` 实时公开接口，严禁编造未返回的搜索量、CPC 或竞品数据。
4. **顺带给出下一步动作**：如果是找选题/做产品，可主动建议用 `lookup` 扩词或 `domains` 核验可注册域名。

---

## 进阶：在 WorkBuddy / Claude / Cursor 中直接挂载 Remote MCP 连接器

除了以技能形式调用，你也可以在 WorkBuddy 顶部 **「连接器」**（或 Claude Desktop / Cursor / Windsurf）中直接添加免费免密钥的 Remote MCP 地址（见本目录 `mcp-connector.json`）：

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
