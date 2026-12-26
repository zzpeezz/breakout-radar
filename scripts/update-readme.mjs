import { randomUUID } from 'node:crypto';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';

const MAIN_PUBLIC_ORIGIN = 'https://www.qyqr.site';
const SEO_PUBLIC_ORIGIN = 'https://seo.qyqr.site';
const BOARD_PATH = '/api/board?hideNews=1&growth=1000&sort=volume&dir=desc';
const START = '<!-- DAILY_SNAPSHOT_START -->';
const END = '<!-- DAILY_SNAPSHOT_END -->';
const TREND_LIMIT = 10;
const TOOL_LIMIT = 12;
const GUIDE_LIMIT = 5;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ADDRESS_PATTERN = /(?:[a-z][a-z\d+.-]*:\/\/|\/\/)[^\s<>()\[\]|]+|[^\s<>()\[\]|@]+@[\p{L}\d.-]+|(?:[\p{L}\d](?:[\p{L}\d-]*[\p{L}\d])?[.。．｡])+[\p{L}]{2,}(?![\p{L}\d-])|(?:\b\d{1,3}\.){3}\d{1,3}\b/giu;

function redactAddresses(value) {
  return value.replace(ADDRESS_PATTERN, '[redacted]');
}

function escapeCell(value) {
  return redactAddresses(String(value))
    .replace(/\s+/gu, ' ')
    .trim()
    .replace(/[&<>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character])
    .replace(/[\\|`*_{}\[\]~]/g, '\\$&');
}

function publicSegment(value) {
  if (typeof value !== 'string') return null;
  const segment = value.trim();
  if (!segment || segment === '.' || segment === '..' || redactAddresses(segment) !== segment) {
    return null;
  }
  return encodeURIComponent(segment.toWellFormed())
    .replace(/[!'()*]/g, character => '%' + character.charCodeAt(0).toString(16).toUpperCase());
}

function publicLink(label, origin, path, segment) {
  return `[${escapeCell(label)}](${origin}${path}${segment})`;
}

function renderTable(headers, rows) {
  const line = cells => `| ${cells.join(' | ')} |`;
  return [line(headers), line(headers.map(() => '---')), ...rows.map(line)].join('\n');
}

function hasText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function selectTrends(items) {
  const selected = new Map();
  for (const item of items) {
    if (!hasText(item?.term) || !Number.isFinite(item.growth) || item.growth < 1000
      || item.active1000 === false || item.isNoise === true || !Array.isArray(item.regions)) continue;
    const key = publicSegment(item?.key);
    if (!key || selected.has(key)) continue;
    const markets = new Set(item.regions.filter(region => /^[A-Z]{2}$/.test(region)));
    if (!markets.size) continue;
    selected.set(key, { key, term: item.term, markets: markets.size, growth: item.growth });
    if (selected.size === TREND_LIMIT) break;
  }
  return [...selected.values()];
}

function guideDate(guide) {
  return Date.parse(guide.publishedAt) || Date.parse(guide.day) || 0;
}

function safePublicAssetUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (!['www.qyqr.site', 'seo.qyqr.site', 'youtu.be', 'www.youtube.com'].includes(url.hostname)) return null;
    return url.href;
  } catch { return null; }
}

export function renderSnapshotSection({ board, tools, guides = [], opportunities = null }) {
  const trends = selectTrends(board.items);
  const trendRows = trends.map(({ key, term, markets, growth }) => [
    publicLink(term, MAIN_PUBLIC_ORIGIN, '/trend/', key),
    markets,
    `${growth}%+`,
  ]);

  const publishedTools = tools.flatMap(tool => {
    const slug = publicSegment(tool?.slug);
    if (!slug || !hasText(tool.title) || (tool.status && tool.status !== 'published')) return [];
    const ts = Date.parse(tool.publishedAt || tool.updatedAt || '') || 0;
    return [{ slug, title: tool.title, ts }];
  });
  const orderedTools = publishedTools.some(t => t.ts > 0)
    ? [...publishedTools].sort((a, b) => b.ts - a.ts)
    : publishedTools;
  const toolRows = orderedTools.slice(0, TOOL_LIMIT).map(tool => [
    publicLink(tool.title, MAIN_PUBLIC_ORIGIN, '/tools/', tool.slug),
  ]);

  const guideRows = guides
    .filter(guide => publicSegment(guide?.slug) && hasText(guide.en?.title) && hasText(guide.zh?.title))
    .sort((a, b) => guideDate(b) - guideDate(a) || a.slug.localeCompare(b.slug, 'en'))
    .slice(0, GUIDE_LIMIT)
    .map(guide => [
      publicLink(guide.en.title, SEO_PUBLIC_ORIGIN, '/en/guides/', publicSegment(guide.slug)),
      escapeCell(guide.zh.title),
    ]);

  const oppItems = Array.isArray(opportunities?.distributionKit?.items) ? opportunities.distributionKit.items : [];
  const oppRows = oppItems.slice(0, 3).flatMap(item => {
    if (!hasText(item?.term)) return [];
    const toolUrl = safePublicAssetUrl(item.surfaces?.toolUrl);
    const guideUrl = safePublicAssetUrl(item.surfaces?.guideUrlEn);
    const videoUrl = safePublicAssetUrl(item.linkedVideo?.url);
    const links = [
      toolUrl ? `[Live Tool / Radar](${toolUrl})` : null,
      guideUrl ? `[Deep Dive](${guideUrl})` : null,
      videoUrl ? `[YouTube](${videoUrl})` : null,
    ].filter(Boolean);
    if (!links.length) return [];
    return [[escapeCell(item.term), links.join(' · ')]];
  });

  const toolSection = toolRows.length
    ? renderTable(['Tool'], toolRows) + (orderedTools.length > TOOL_LIMIT
      ? `\n\n[Browse all ${orderedTools.length} live tools →](${MAIN_PUBLIC_ORIGIN}/tools)`
      : '')
    : `[Browse free tools](${MAIN_PUBLIC_ORIGIN}/tools)`;

  const sections = [
    `## Daily Snapshot — ${escapeCell(board.day)}`,
    '### Global Breakout Trends',
    trendRows.length ? renderTable(['Search term', 'Markets', 'Growth band'], trendRows)
      : 'No active breakout terms are available for this snapshot.',
    '### Free Interactive Tools',
    toolSection,
  ];
  if (guideRows.length) {
    sections.push('### Latest Bilingual Research Guides',
      renderTable(['English guide', '中文标题'], guideRows));
  }
  if (oppRows.length) {
    sections.push('### Rising Search Opportunities & Multi-Surface Matrix',
      renderTable(['Target query', 'Resources'], oppRows));
  }
  const safeDay = DATE_PATTERN.test(board.day) ? board.day : '';
  sections.push(
    `Explore: ${safeDay ? `[Daily Digest (${safeDay})](${SEO_PUBLIC_ORIGIN}/en/digest/${safeDay}) · [中文日报](${SEO_PUBLIC_ORIGIN}/digest/${safeDay}) · ` : ''}[All Tools](${MAIN_PUBLIC_ORIGIN}/tools) · [Trend Studio](${MAIN_PUBLIC_ORIGIN}/studio)`
  );
  return sections.join('\n\n');
}

export function updateReadmeContent(readme, section) {
  const starts = [...readme.matchAll(/^<!-- DAILY_SNAPSHOT_START -->$/gm)];
  const ends = [...readme.matchAll(/^<!-- DAILY_SNAPSHOT_END -->$/gm)];
  if (starts.length !== 1 || ends.length !== 1 || starts[0].index >= ends[0].index) {
    throw new Error('README must contain one ordered pair of daily snapshot markers.');
  }
  const eol = readme.includes('\r\n') ? '\r\n' : '\n';
  return readme.slice(0, starts[0].index + START.length)
    + eol + eol + section.trim().replace(/\r?\n/g, eol) + eol + eol
    + readme.slice(ends[0].index);
}

async function fetchJson(fetchImpl, origin, path) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetchImpl(new URL(path, origin), {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(35_000),
      });
      if (response.ok) return await response.json();
      if (response.status < 500 && response.status !== 429) return null;
    } catch {
      // Retry once on transient network/cold-start timeout.
    }
    if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 600));
  }
  return null;
}

export async function loadSnapshot({
  fetchImpl = globalThis.fetch,
  mainOrigin = process.env.MAIN_ORIGIN || MAIN_PUBLIC_ORIGIN,
  fallbackOrigin = process.env.MAIN_FALLBACK_ORIGIN,
  seoOrigin = process.env.SEO_ORIGIN || SEO_PUBLIC_ORIGIN,
  seoFallbackOrigin = process.env.SEO_FALLBACK_ORIGIN,
} = {}) {
  async function fetchMain(path, valid, label) {
    for (const origin of new Set([mainOrigin, fallbackOrigin].filter(Boolean))) {
      const data = await fetchJson(fetchImpl, origin, path);
      if (valid(data)) return data;
    }
    throw new Error(`Could not load the ${label} feed.`);
  }

  async function fetchSeo(path, valid) {
    for (const origin of new Set([seoOrigin, seoFallbackOrigin].filter(Boolean))) {
      const data = await fetchJson(fetchImpl, origin, path);
      if (valid(data)) return data;
    }
    return null;
  }

  function validBoard(data) {
    return Array.isArray(data?.items) && DATE_PATTERN.test(data.day)
      && !data.archiveUnavailable && !data.selectedMissing;
  }

  const [board, tools, guides] = await Promise.all([
    fetchMain(BOARD_PATH, validBoard, 'breakout trends'),
    fetchMain('/api/tools', data => Array.isArray(data?.items), 'free tools'),
    fetchSeo('/api/guides', data => Array.isArray(data?.guides)),
  ]);

  const opportunities = guides?.guides?.length
    ? await fetchSeo('/api/seo/opportunities', data => Array.isArray(data?.distributionKit?.items))
    : null;

  const research = guides?.guides?.length ? guides :
    await fetchMain('/api/briefing', data => Array.isArray(data?.guides), 'research guides').catch(() => null);
  const items = [...board.items];
  for (let page = 2; page <= board.pages && selectTrends(items).length < TREND_LIMIT; page++) {
    const next = await fetchMain(`${BOARD_PATH}&date=${encodeURIComponent(board.day)}&page=${page}`,
      data => validBoard(data) && data.day === board.day && data.page === page, 'breakout trends');
    items.push(...next.items);
  }

  return {
    board: { ...board, items },
    tools: tools.items,
    guides: Array.isArray(research?.guides) ? research.guides : [],
    opportunities: opportunities && Array.isArray(opportunities?.distributionKit?.items) ? opportunities : null,
  };
}

async function main() {
  const file = new URL('../README.md', import.meta.url);
  const readme = await readFile(file, 'utf8');
  const snapshot = await loadSnapshot();
  const updated = updateReadmeContent(readme, renderSnapshotSection(snapshot));
  if (updated === readme) {
    console.log('README snapshot is already current.');
    return;
  }
  const temporary = new URL(`../.README-${randomUUID()}.tmp`, import.meta.url);
  try {
    await writeFile(temporary, updated, { flag: 'wx' });
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
  console.log(`README snapshot updated for ${snapshot.board.day}.`);
}

if (import.meta.main) {
  try {
    await main();
  } catch (error) {
    const detail = redactAddresses(String(error?.message || 'unknown error'));
    console.error(`Could not update the README snapshot (${detail}). Check the snapshot markers and feed availability.`);
    process.exitCode = 1;
  }
}
