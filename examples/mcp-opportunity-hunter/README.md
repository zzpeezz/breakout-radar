# Hunt Product Opportunities in Claude Desktop or Cursor via Breakout MCP

Connect your AI coding assistant directly to live 16-market Google Trends breakouts (`$0`, no API key).

## 1. Add Remote MCP Config

Copy `claude_desktop_config.json` into Claude Desktop, Cursor (`.cursor/mcp.json`), or VS Code MCP settings:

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

## 2. Copy-Paste Opportunity Hunter Prompt

> Use the `breakout` MCP server:
> 1. Call `breakout_sync_status` to verify today's snapshot date.
> 2. Call `get_breakout_trends` for `US`, `GB`, and `DE` (`growth: 1000`, `hideNews: true`, `limit: 15`).
> 3. Filter out celebrity/sports/one-day news and pick the top 3 recurring utility or developer workflow queries.
> 4. For each pick, call `get_trend_detail` and output: user pain point, MVP scope for a solo developer (buildable in 1 weekend), existing competitors, and monetization angle.

## 3. Test From Terminal (Node 20+, Zero Dependencies)

```bash
node run_mcp_demo.mjs US 5
```
