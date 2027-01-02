#!/usr/bin/env python3
"""
Breakout Google Trends Skill CLI (Zero Dependencies · Python 3.8+ stdlib)
Free, zero-API-key global 16-market Google Trends Breakout tracker,
opportunity screener, live related-query lookup, and RDAP domain checker.

Data source: https://www.qyqr.site (CC BY 4.0)
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE_URL = "https://www.qyqr.site"
USER_AGENT = "BreakoutWorkBuddySkill/1.0 (+https://www.qyqr.site/developers)"

TASK_RE = re.compile(
    r"(?<![-\w])(?:calculator|calc|converter|generator|editor|checker|tester|builder|formatter|validator|"
    r"planner|estimator|parser|decoder|encoder|simulator|tracker|analyzer|diff|template|checklist|"
    r"api|mcp|sdk|cli|tool|tools|plugin|workflow|automation|agent|prompt|"
    r"claude(?:\s+(?:ai|code|desktop|api|mcp|pro|sonnet|opus|haiku|3|4))|deepseek|gpt|chatgpt|openai|"
    r"gemini|grok|pricing|cost|tax|salary|mortgage|loan|pension|benefit|seo|domain)(?![-\w])",
    re.IGNORECASE,
)
NOISE_RE = re.compile(
    r"\b(?:vs\.?|versus|score|standings|playoffs|weather|lottery|obituary|died|murder|shooting|"
    r"arrested|movie|film|episode|trailer|lyrics|horoscope|christmas|santa|new year|outage|down|"
    r"share price|stock price|fuel price|petrol|diesel|gold rate|cyber\s*attack|cyberattaque|breach)\b",
    re.IGNORECASE,
)


def fetch_json(path: str, params: dict | None = None, retries: int = 2) -> dict:
    url = BASE_URL + path
    if params:
        clean = {k: str(v) for k, v in params.items() if v is not None and str(v) != ""}
        if clean:
            url += "?" + urllib.parse.urlencode(clean)
    last_err = None
    for attempt in range(retries + 1):
        req = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": USER_AGENT})
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            last_err = f"HTTP {exc.code}: {exc.reason}"
            if exc.code in (502, 503, 504) and attempt < retries:
                time.sleep(2.0 * (attempt + 1))
                continue
            raise RuntimeError(f"Request failed ({last_err}) for {url}") from exc
        except Exception as exc:
            last_err = str(exc)
            if attempt < retries:
                time.sleep(2.0 * (attempt + 1))
                continue
            raise RuntimeError(f"Request failed ({last_err}) for {url}") from exc
    raise RuntimeError(f"Request failed ({last_err}) for {url}")


def fmt_growth(val: int | float | None) -> str:
    n = int(val or 0)
    return "1000%+" if n >= 1000 else f"+{n}%"


def fmt_volume(val: int | float | None) -> str:
    n = int(val or 0)
    if n >= 10000:
        return f"{n / 10000:.1f}万+"
    return f"{n:,}+" if n > 0 else "—"


def cmd_status(args: argparse.Namespace) -> None:
    data = fetch_json("/api/board/status")
    if args.format == "json":
        print(json.dumps(data, ensure_ascii=False, indent=2))
        return
    print(f"### Breakout 全球热词采集状态")
    print(f"- **最新快照日期**: `{data.get('day')}`")
    print(f"- **最近更新时间 (UTC)**: `{data.get('at')}`")
    print(f"- **覆盖国家/地区**: `{data.get('regions')}/{data.get('planned')}`")
    print(f"- **当日热词总数**: `{data.get('total', 0):,}`")
    print(f"- **是否过期**: `{'否 (实时)' if not data.get('stale') else '是'}`")
    print(f"- **官网榜单**: {BASE_URL}")


def cmd_rising(args: argparse.Namespace) -> None:
    params = {
        "growth": args.growth,
        "window": args.window,
        "sort": args.sort,
        "dir": "desc",
        "hideNews": "1" if args.hide_news else "",
        "region": (args.region or "").upper(),
        "focus": "tools" if args.focus == "tools" else "",
        "q": args.query or "",
        "view": "multi" if args.multi else "",
    }
    data = fetch_json("/api/board", params)
    raw_items = list(data.get("items") or [])
    # Short ASCII queries (e.g. "ai", "mcp", "seo") need word-boundary matching so "traitors" doesn't match "ai"
    if args.query and len(args.query.strip()) <= 3 and re.fullmatch(r"[A-Za-z0-9]+", args.query.strip()):
        wb = re.compile(r"(?<![A-Za-z0-9])" + re.escape(args.query.strip()) + r"(?![A-Za-z0-9])", re.IGNORECASE)
        pages = min(int(data.get("pages") or 1), 5)
        for p in range(2, pages + 1):
            extra = fetch_json("/api/board", {**params, "page": str(p)})
            raw_items.extend(extra.get("items") or [])
        filtered = [
            it for it in raw_items
            if wb.search(str(it.get("term") or "")) or any(wb.search(str(r)) for r in (it.get("related") or []))
        ]
        if filtered:
            raw_items = filtered
    items = raw_items[: args.limit]
    if args.format == "json":
        print(json.dumps({
            "day": data.get("day"),
            "at": data.get("at"),
            "regionsCovered": f"{data.get('successful', 0)}/{data.get('planned', 16)}",
            "matching": data.get("matching", len(items)),
            "items": [
                {
                    "rank": it.get("rank"),
                    "term": it.get("term"),
                    "growth": it.get("growth"),
                    "volume": it.get("volume"),
                    "regions": it.get("regions", []),
                    "active": it.get("active"),
                    "url": f"{BASE_URL}/trend/{urllib.parse.quote(str(it.get('key') or it.get('term') or ''))}",
                }
                for it in items
            ],
        }, ensure_ascii=False, indent=2))
        return
    if args.format == "csv":
        buf = io.StringIO()
        writer = csv.writer(buf)
        writer.writerow(["rank", "term", "growth", "volume", "regions", "active", "url"])
        for it in items:
            url = f"{BASE_URL}/trend/{urllib.parse.quote(str(it.get('key') or it.get('term') or ''))}"
            writer.writerow([it.get("rank"), it.get("term"), fmt_growth(it.get("growth")), it.get("volume", 0), ",".join(it.get("regions", [])), it.get("active"), url])
        print(buf.getvalue().strip())
        return

    region_label = (args.region or "全球 16 国").upper() if args.region else "全球 16 国"
    print(f"### 谷歌实时飙升热搜词（{region_label} · {data.get('day')}）")
    print(f"> 数据源：[Breakout Radar]({BASE_URL}) · 覆盖 `{data.get('successful', 0)}/{data.get('planned', 16)}` 地区 · 匹配 `{data.get('matching', 0):,}` 词 · 更新 `{data.get('at')}`\n")
    if not items:
        print("当前筛选条件下暂无匹配热词，可尝试放宽 `--growth 500` 或去掉 `--region` / `--focus`。")
        return
    print("| # | 热搜词 | 涨幅 | 搜索量 | 涉及地区 | 状态 |")
    print("| ---: | :--- | :--- | :--- | :--- | :--- |")
    for idx, it in enumerate(items, 1):
        term = str(it.get("term", "")).replace("|", "\\|")
        key = urllib.parse.quote(str(it.get("key") or it.get("term") or ""))
        regs = ", ".join((it.get("regions") or [])[:4])
        if len(it.get("regions") or []) > 4:
            regs += f" +{len(it['regions']) - 4}"
        status = "上升中" if it.get("active") else "回落"
        print(f"| {idx} | [{term}]({BASE_URL}/trend/{key}) | {fmt_growth(it.get('growth'))} | {fmt_volume(it.get('volume'))} | {regs or '—'} | {status} |")


def cmd_opportunities(args: argparse.Namespace) -> None:
    # Fetch high-signal non-news trends across both tool-focused and general high-growth boards
    board_tools = fetch_json("/api/board", {"hideNews": "1", "focus": "tools", "growth": "1000", "sort": "volume", "dir": "desc"})
    board_multi = fetch_json("/api/board", {"hideNews": "1", "growth": "1000", "view": "multi", "sort": "growth", "dir": "desc"})
    seen = {}
    for row in (board_tools.get("items") or []) + (board_multi.get("items") or []):
        key = str(row.get("key") or row.get("term") or "").lower().strip()
        if not key or key in seen:
            continue
        term = str(row.get("term") or "").strip()
        if len(term) < 3 or NOISE_RE.search(term):
            continue
        related = " ".join(row.get("related") or [])
        blob = f"{term} {related}"
        has_task = bool(TASK_RE.search(term))
        has_rel_task = bool(TASK_RE.search(related))
        regions = row.get("regions") or []
        words = len(term.split())
        score = (
            (30 if has_task else 15 if has_rel_task else 4)
            + (15 if words >= 2 else 6)
            + min(20, len(regions) * 6)
            + (15 if int(row.get("growth") or 0) >= 1000 else 8)
            + (10 if row.get("active", True) else 4)
            + min(10, len(row.get("related") or []) * 3)
        )
        seen[key] = {
            "term": term,
            "key": row.get("key") or term,
            "score": min(100, score),
            "growth": row.get("growth", 0),
            "volume": row.get("volume", 0),
            "regions": regions,
            "angle": "AI / 工具 / 商业需求" if has_task else ("跨国趋势信息差" if len(regions) >= 2 else "细分上升需求"),
            "url": f"{BASE_URL}/trend/{urllib.parse.quote(str(row.get('key') or term))}",
            "domainUrl": f"{BASE_URL}/domains?q={urllib.parse.quote(term)}",
        }
    ranked = sorted(seen.values(), key=lambda x: (-x["score"], -len(x["regions"]), -(x["volume"] or 0)))[: args.limit]
    if args.format == "json":
        print(json.dumps({"day": board_tools.get("day"), "opportunities": ranked}, ensure_ascii=False, indent=2))
        return
    print(f"### 今日值得关注的产品与出海机会（{board_tools.get('day')}）")
    print(f"> 数据源：[Breakout Radar]({BASE_URL}) · 自动过滤娱乐/赛事/油价/股价噪音\n")
    print("| 机会词 | 机会分 | 切入方向 | 涨幅 | 地区 | 快捷操作 |")
    print("| :--- | :---: | :--- | :--- | :--- | :--- |")
    for it in ranked:
        term = it["term"].replace("|", "\\|")
        regs = ", ".join(it["regions"][:3]) + (f" +{len(it['regions']) - 3}" if len(it["regions"]) > 3 else "")
        print(f"| [{term}]({it['url']}) | **{it['score']}/100** | {it['angle']} | {fmt_growth(it['growth'])} | {regs or '—'} | [核验域名]({it['domainUrl']}) |")


def cmd_lookup(args: argparse.Namespace) -> None:
    data = fetch_json("/api/lookup", {"q": args.term, "geo": (args.geo or "").upper(), "lang": args.lang})
    if args.format == "json":
        print(json.dumps(data, ensure_ascii=False, indent=2))
        return
    rising = (data.get("rising") or [])[: args.limit]
    top = (data.get("top") or [])[: args.limit]
    print(f"### Google Trends 实时相关词扩展：`{args.term}`" + (f"（地区：{(args.geo or '全球').upper()}）" if args.geo else "（全球）"))
    print(f"> 数据源：[Breakout Live Search]({BASE_URL}/explore?q={urllib.parse.quote(args.term)})\n")
    if rising:
        print("#### 上升相关词（Rising）")
        print("| # | 相关查询 | 涨幅 / 热度 |")
        print("| ---: | :--- | :--- |")
        for idx, row in enumerate(rising, 1):
            q = str(row.get("query") or row.get("term") or "").replace("|", "\\|")
            val = row.get("formattedValue") or row.get("value") or "—"
            print(f"| {idx} | {q} | {val} |")
    if top:
        print("\n#### 热门相关词（Top）")
        print("| # | 相关查询 | 相对热度 |")
        print("| ---: | :--- | :--- |")
        for idx, row in enumerate(top, 1):
            q = str(row.get("query") or row.get("term") or "").replace("|", "\\|")
            val = row.get("formattedValue") or row.get("value") or "—"
            print(f"| {idx} | {q} | {val} |")
    if not rising and not top:
        print(data.get("message") or "暂未返回相关上升词，可稍后重试或换用更短的核心词根。")


def cmd_domains(args: argparse.Namespace) -> None:
    data = fetch_json("/api/domains/check", {
        "q": args.term,
        "variants": "1" if args.variants else "",
        "tlds": args.tlds or "",
    })
    if args.format == "json":
        print(json.dumps(data, ensure_ascii=False, indent=2))
        return
    items = (data.get("results") or data.get("items") or [])[: args.limit]
    print(f"### 域名实时可注册核验：`{args.term}`")
    print(f"> 数据源：[Breakout Domain Sniping]({BASE_URL}/domains?q={urllib.parse.quote(args.term)})\n")
    if not items:
        print("暂无域名核验结果。")
        return
    status_map = {"available": "✅ 可注册", "registered": "已注册", "expiring": "🔥 即将过期", "unknown": "待核验"}
    print("| 域名 | 状态 | 注册商 / 备注 |")
    print("| :--- | :--- | :--- |")
    for it in items:
        dom = it.get("domain", "—")
        st = status_map.get(it.get("status"), str(it.get("status") or "—"))
        note = it.get("registrar") or (f"到期 {str(it.get('expiresAt'))[:10]}" if it.get("expiresAt") else "—")
        print(f"| `{dom}` | {st} | {note} |")


def main() -> int:
    parser = argparse.ArgumentParser(description="Breakout free Google Trends Breakout & Opportunity CLI (zero API key)")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_status = sub.add_parser("status", help="Check latest 16-market collection status")
    p_status.add_argument("--format", choices=["md", "json"], default="md")
    p_status.set_defaults(func=cmd_status)

    p_rising = sub.add_parser("rising", help="Fetch live rising Google Trends breakout queries")
    p_rising.add_argument("--region", default="", help="2-letter region code (US, GB, DE, JP, KR, IN, CA, AU, FR, IT, BR, MX, ID, PK, BD, NG)")
    p_rising.add_argument("--growth", choices=["1000", "500", "all"], default="1000")
    p_rising.add_argument("--window", choices=["24h", "48h", "7d"], default="7d")
    p_rising.add_argument("--sort", choices=["latest", "growth", "volume"], default="volume")
    p_rising.add_argument("--hide-news", action="store_true", default=False)
    p_rising.add_argument("--focus", choices=["", "tools"], default="")
    p_rising.add_argument("--query", default="", help="Filter keywords containing substring (e.g. ai, claude, tax)")
    p_rising.add_argument("--multi", action="store_true", default=False, help="Only terms surging in multiple regions")
    p_rising.add_argument("--limit", type=int, default=20)
    p_rising.add_argument("--format", choices=["md", "json", "csv"], default="md")
    p_rising.set_defaults(func=cmd_rising)

    p_opp = sub.add_parser("opportunities", help="Rank today's non-news product & indie-dev opportunities")
    p_opp.add_argument("--limit", type=int, default=10)
    p_opp.add_argument("--format", choices=["md", "json"], default="md")
    p_opp.set_defaults(func=cmd_opportunities)

    p_lookup = sub.add_parser("lookup", help="Expand live related rising queries for any keyword")
    p_lookup.add_argument("term", help="Seed keyword (e.g. 'ai agent', 'claude desktop')")
    p_lookup.add_argument("--geo", default="", help="Optional 2-letter country code (e.g. US)")
    p_lookup.add_argument("--lang", choices=["zh", "en"], default="zh")
    p_lookup.add_argument("--limit", type=int, default=15)
    p_lookup.add_argument("--format", choices=["md", "json"], default="md")
    p_lookup.set_defaults(func=cmd_lookup)

    p_dom = sub.add_parser("domains", help="Check live RDAP domain availability for a trend keyword")
    p_dom.add_argument("term", help="Keyword or domain name")
    p_dom.add_argument("--variants", action="store_true", default=False, help="Include get/app/ai/hub/tool variants")
    p_dom.add_argument("--tlds", default="", help="Optional comma-separated TLDs (e.g. com,ai,io)")
    p_dom.add_argument("--limit", type=int, default=20)
    p_dom.add_argument("--format", choices=["md", "json"], default="md")
    p_dom.set_defaults(func=cmd_domains)

    args = parser.parse_args()
    try:
        args.func(args)
        return 0
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
