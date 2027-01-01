# Python Breakout Trends Tracker (Zero Dependencies)

Pull live +500% / +1,000% Google Trends breakouts across 16 global markets using Python 3 stdlib only—no API key, no credit card.

## Quick Run

```bash
# Global top 10 breakout terms (Markdown table)
python3 fetch_breakouts.py

# Filter US +1,000% non-news breakouts
python3 fetch_breakouts.py --region US --growth 1000 --limit 10

# Export Japan breakouts to CSV
python3 fetch_breakouts.py --region JP --format csv > jp_breakouts.csv

# Machine-readable JSON output for pipelines
python3 fetch_breakouts.py --region GB --format json
```

API docs & live browser playground: https://www.qyqr.site/en/developers
