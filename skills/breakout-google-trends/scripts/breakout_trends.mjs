#!/usr/bin/env node
/**
 * Breakout Google Trends Skill CLI (Zero Dependencies · Node 18+)
 * Free, zero-API-key 16-market Google Trends Breakout tracker,
 * opportunity screener, live related-query lookup, and RDAP domain checker.
 *
 * Data source: https://www.qyqr.site (CC BY 4.0)
 */

const BASE_URL = 'https://www.qyqr.site';
const UA = 'BreakoutWorkBuddySkill/1.0 (+https://www.qyqr.site/developers)';

async function fetchJson(path, params = {}, retries = 2) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v) !== '') qs.set(k, String(v));
  }
  const url = BASE_URL + path + (qs.size ? '?' + qs.toString() : '');
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': UA },
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) {
        if ([502, 503, 504].includes(res.status) && attempt < retries) {
          await new Promise(r => setTimeout(r, 2000 * (attempt + 1)));
          continue;
        }
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, 2000 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
}

function parseFlags(argv) {
  const flags = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok.startsWith('--')) {
      const key = tok.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) flags[key] = true;
      else { flags[key] = next; i++; }
    } else {
      flags._.push(tok);
    }
  }
  return flags;
}

const fmtGrowth = n => (Number(n) >= 1000 ? '1000%+' : `+${Number(n) || 0}%`);

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const f = parseFlags(rest);
  if (!cmd || cmd === '--help' || cmd === '-h') {
    console.log('Usage: node breakout_trends.mjs <status|rising|opportunities|lookup|domains> [options]');
    return;
  }
  if (cmd === 'status') {
    const data = await fetchJson('/api/board/status');
    console.log(JSON.stringify(data, null, 2));
    return;
  }
  if (cmd === 'rising') {
    const limit = Math.min(50, Math.max(1, Number(f.limit) || 20));
    const data = await fetchJson('/api/board', {
      growth: f.growth || '1000',
      window: f.window || '7d',
      sort: f.sort || 'volume',
      dir: 'desc',
      hideNews: f['hide-news'] ? '1' : '',
      region: f.region ? String(f.region).toUpperCase() : '',
      focus: f.focus === 'tools' ? 'tools' : '',
      q: f.query || '',
      view: f.multi ? 'multi' : '',
    });
    const items = (data.items || []).slice(0, limit);
    if (f.format === 'json') {
      console.log(JSON.stringify({ day: data.day, at: data.at, matching: data.matching, items }, null, 2));
      return;
    }
    console.log(`### 谷歌实时飙升热搜词（${data.day} · 匹配 ${data.matching} 词）\n`);
    console.log('| # | 热搜词 | 涨幅 | 涉及地区 | 详情 |');
    console.log('| ---: | :--- | :--- | :--- | :--- |');
    items.forEach((it, idx) => {
      const link = `${BASE_URL}/trend/${encodeURIComponent(it.key || it.term)}`;
      console.log(`| ${idx + 1} | ${it.term} | ${fmtGrowth(it.growth)} | ${(it.regions || []).slice(0, 4).join(', ')} | [查看](${link}) |`);
    });
    return;
  }
  if (cmd === 'opportunities') {
    const limit = Math.min(20, Math.max(1, Number(f.limit) || 10));
    const feed = await fetchJson('/api/geo/feed.json');
    const items = (feed.topTrends || []).slice(0, limit);
    console.log(JSON.stringify({ day: feed.day, regionsCount: feed.regionsCount, topTrends: items }, null, 2));
    return;
  }
  if (cmd === 'lookup') {
    const term = f._[0];
    if (!term) throw new Error('Missing keyword: node breakout_trends.mjs lookup "<term>"');
    const data = await fetchJson('/api/lookup', { q: term, geo: f.geo ? String(f.geo).toUpperCase() : '', lang: f.lang || 'zh' });
    console.log(JSON.stringify(data, null, 2));
    return;
  }
  if (cmd === 'domains') {
    const term = f._[0];
    if (!term) throw new Error('Missing keyword: node breakout_trends.mjs domains "<term>"');
    const data = await fetchJson('/api/domains/check', { q: term, variants: f.variants ? '1' : '', tlds: f.tlds || '' });
    console.log(JSON.stringify(data, null, 2));
    return;
  }
  throw new Error('Unknown subcommand: ' + cmd);
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
