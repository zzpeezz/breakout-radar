#!/usr/bin/env python3
"""
Fetch live +500% / +1,000% Google Trends breakout searches across 16 global markets
from Breakout's free, zero-API-key JSON API (https://www.qyqr.site/en/developers).

Zero third-party dependencies (Python 3.9+ stdlib only).

Usage:
  python3 fetch_breakouts.py
  python3 fetch_breakouts.py --region US --growth 1000 --limit 10
  python3 fetch_breakouts.py --region JP --format csv > jp_breakouts.csv
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
import urllib.parse
import urllib.request

FEED_URL = "https://www.qyqr.site/api/geo/feed.json"
BOARD_URL = "https://www.qyqr.site/api/board"
HEADERS = {"User-Agent": "breakout-python-example/1.0 (+https://github.com/zzpeezz/breakout-radar)"}


def fetch_json(url: str, timeout: int = 15) -> dict:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def get_breakouts(region: str = "", growth: int = 1000, hide_news: bool = True, limit: int = 10) -> tuple[str, list[dict]]:
    if region:
        params = urllib.parse.urlencode({
            "region": region.upper(),
            "growth": str(growth),
            "hideNews": "1" if hide_news else "0",
            "sort": "volume",
            "dir": "desc",
        })
        data = fetch_json(f"{BOARD_URL}?{params}")
        items = data.get("items", [])[:limit]
        rows = [
            {
                "term": item.get("term", ""),
                "growth": f"+{item.get('growth', 0)}%",
                "markets": len(item.get("regions", [])),
                "regions": ",".join(item.get("regions", [])),
                "volume_floor": item.get("volume", 0),
                "url": f"https://www.qyqr.site/en/trend/{urllib.parse.quote(item.get('key') or item.get('term', ''))}",
            }
            for item in items
        ]
        return str(data.get("day") or ""), rows

    data = fetch_json(FEED_URL)
    items = data.get("topTrends", [])[:limit]
    rows = [
        {
            "term": item.get("term", ""),
            "growth": f"+{item.get('growth', 0)}%",
            "markets": item.get("markets") or len(item.get("regions", [])),
            "regions": ",".join(item.get("regions", [])),
            "volume_floor": item.get("volume", 0),
            "url": item.get("url") or f"https://www.qyqr.site/en/trend/{urllib.parse.quote(item.get('term', ''))}",
        }
        for item in items
    ]
    return str(data.get("day") or ""), rows


def main() -> int:
    parser = argparse.ArgumentParser(description="Fetch live 16-market Google Trends breakouts (no API key).")
    parser.add_argument("--region", default="", help="Optional 2-letter market code (e.g. US, GB, JP, DE, IN)")
    parser.add_argument("--growth", type=int, choices=[500, 1000], default=1000, help="Growth tier (500 or 1000)")
    parser.add_argument("--include-news", action="store_true", help="Include sports/news queries")
    parser.add_argument("--limit", type=int, default=10, help="Max rows to print")
    parser.add_argument("--format", choices=["markdown", "csv", "json"], default="markdown")
    args = parser.parse_args()

    day, rows = get_breakouts(
        region=args.region,
        growth=args.growth,
        hide_news=not args.include_news,
        limit=max(1, min(30, args.limit)),
    )

    if args.format == "json":
        print(json.dumps({"day": day, "region": args.region.upper() or "GLOBAL", "items": rows}, ensure_ascii=False, indent=2))
        return 0

    if args.format == "csv":
        writer = csv.DictWriter(sys.stdout, fieldnames=["term", "growth", "markets", "regions", "volume_floor", "url"])
        writer.writeheader()
        writer.writerows(rows)
        return 0

    scope = args.region.upper() if args.region else "16 Global Markets"
    print(f"# Breakout Google Trends — {scope} ({day})\n")
    print("| # | Search Term | Growth | Markets | Volume Floor |")
    print("|---:|---|---:|---:|---:|")
    for idx, row in enumerate(rows, 1):
        vol = f"{int(row['volume_floor']):,}+" if row["volume_floor"] else "—"
        print(f"| {idx} | [{row['term']}]({row['url']}) | {row['growth']} | {row['markets']} ({row['regions']}) | {vol} |")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
