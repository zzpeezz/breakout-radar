import assert from 'node:assert/strict';
import test from 'node:test';
import { loadSnapshot, renderSnapshotSection, updateReadmeContent } from '../scripts/update-readme.mjs';

const START = '<!-- DAILY_SNAPSHOT_START -->';
const END = '<!-- DAILY_SNAPSHOT_END -->';
const README = `# Breakout Radar\n\n${START}\nOld snapshot\n${END}\n\n## System Architecture\n`;
const BOARD_QUERY = 'hideNews=1&growth=1000&sort=volume&dir=desc';
const snapshot = {
  board: {
    day: '2026-12-03',
    items: [{ term: 'tool trends', key: 'tool trends', growth: 1000, regions: ['US', 'GB', 'US'] }],
  },
  tools: [{ slug: 'calculator', title: 'Free calculator', status: 'published' }],
  guides: [{
    slug: 'trend-guide',
    publishedAt: '2026-12-03T00:00:00Z',
    en: { title: 'Trend guide' },
    zh: { title: '趋势指南' },
  }],
};

test('replaces the marked snapshot and preserves surrounding README content', () => {
  const section = renderSnapshotSection(snapshot);
  const updated = updateReadmeContent(README, section);
  assert.equal(updated, README.replace('Old snapshot', `\n${section}\n`));
  assert.ok(section.includes('| [tool trends](https://www.qyqr.site/trend/tool%20trends) | 2 | 1000%+ |'));
  assert.ok(section.includes('[Free calculator](https://www.qyqr.site/tools/calculator)'));
  assert.ok(section.includes('[Trend guide](https://seo.qyqr.site/en/guides/trend-guide) | 趋势指南'));
  assert.throws(() => updateReadmeContent(`${README}${START}\n`, section), /one ordered pair/);
});

test('falls back after public main returns 403 and only publishes public links', async () => {
  const fallbackOrigin = 'https://fallback.invalid';
  const calls = [];
  const data = await loadSnapshot({
    mainOrigin: 'https://www.qyqr.site',
    fallbackOrigin,
    seoOrigin: 'https://seo.qyqr.site',
    fetchImpl: async url => {
      calls.push(url.href);
      if (url.hostname === 'www.qyqr.site') return new Response(null, { status: 403 });
      if (url.pathname === '/api/board') {
        return Response.json({
          ...snapshot.board,
          items: snapshot.board.items.map(item => ({ ...item, url: fallbackOrigin })),
        });
      }
      if (url.pathname === '/api/tools') {
        return Response.json({ items: [{ ...snapshot.tools[0], title: `Calculator at ${url.hostname}` }] });
      }
      return Response.json({ guides: snapshot.guides });
    },
  });
  for (const path of [`/api/board?${BOARD_QUERY}`, '/api/tools']) {
    assert.ok(calls.indexOf(`https://www.qyqr.site${path}`) >= 0);
    assert.ok(calls.indexOf(`${fallbackOrigin}${path}`) > calls.indexOf(`https://www.qyqr.site${path}`));
  }
  const section = renderSnapshotSection(data);
  assert.ok(!section.includes(new URL(fallbackOrigin).hostname));
  assert.ok(section.includes('[tool trends](https://www.qyqr.site/trend/tool%20trends)'));
  assert.ok(section.includes('](https://www.qyqr.site/tools/calculator)'));
});

test('keeps trends and tools when the guide API returns 403', async () => {
  const data = await loadSnapshot({
    fetchImpl: async url => {
      if (url.pathname === '/api/guides') return new Response(null, { status: 403 });
      if (url.pathname === '/api/board') return Response.json(snapshot.board);
      return Response.json({ items: snapshot.tools });
    },
  });
  const section = renderSnapshotSection(data);
  assert.ok(section.includes('Global Breakout Trends'));
  assert.ok(section.includes('Free Interactive Tools'));
  assert.ok(!section.includes('Latest Bilingual Research Guides'));
});

test('escapes table text, markup, and link paths', () => {
  const section = renderSnapshotSection({
    ...snapshot,
    board: {
      ...snapshot.board,
      items: [{
        ...snapshot.board.items[0],
        term: 'Tools | [two](x)\n_*three*_ <b>&',
        key: 'tools (two)?/three',
      }],
    },
    tools: [{ ...snapshot.tools[0], title: 'Free | calculator\r\n`demo`' }],
    guides: [{ ...snapshot.guides[0], zh: { title: '趋势 | 指南\n<B>' } }],
  });
  assert.ok(section.includes(String.raw`[Tools \| \[two\](x) \_\*three\*\_ &lt;b&gt;&amp;](https://www.qyqr.site/trend/tools%20%28two%29%3F%2Fthree)`));
  assert.ok(section.includes('[Free \\| calculator \\`demo\\`](https://www.qyqr.site/tools/calculator)'));
  assert.ok(section.includes(String.raw`| 趋势 \| 指南 &lt;B&gt; |`));
});

test('is idempotent for unchanged data and preserves CRLF line endings', () => {
  for (const readme of [README, README.replaceAll('\n', '\r\n')]) {
    const first = updateReadmeContent(readme, renderSnapshotSection(snapshot));
    assert.equal(updateReadmeContent(first, renderSnapshotSection(snapshot)), first);
    if (readme.includes('\r\n')) assert.doesNotMatch(first, /(?<!\r)\n/);
  }
});

test('fills the Top 10 across pages and orders the five newest bilingual guides', async () => {
  const [trend] = snapshot.board.items;
  const items = Array.from({ length: 10 }, (_, index) => ({
    ...trend,
    key: `term-${index}`,
    term: `Term ${index}`,
  }));
  const guides = Array.from({ length: 6 }, (_, index) => ({
    ...snapshot.guides[0],
    slug: `guide-${index}`,
    publishedAt: `2026-12-0${index + 1}T00:00:00Z`,
  }));
  const requestedPages = [];
  const data = await loadSnapshot({
    fetchImpl: async url => {
      if (url.pathname === '/api/tools') return Response.json({ items: snapshot.tools });
      if (url.pathname === '/api/guides') return Response.json({ guides });
      if (url.pathname === '/api/seo/opportunities') return new Response(null, { status: 404 });
      const page = Number(url.searchParams.get('page') || 1);
      requestedPages.push(page);
      const pageItems = page === 1
        ? [{ ...trend, active1000: false }, { ...trend, isNoise: true }, items[0], items[0]]
        : items.slice(1);
      return Response.json({ ...snapshot.board, page, pages: 2, items: pageItems });
    },
  });
  const section = renderSnapshotSection(data);
  assert.deepEqual(requestedPages, [1, 2]);
  assert.deepEqual([...section.matchAll(/\/trend\/(term-\d)/g)].map(match => match[1]), items.map(item => item.key));
  assert.deepEqual([...section.matchAll(/\/en\/guides\/(guide-\d)/g)].map(match => match[1]),
    ['guide-5', 'guide-4', 'guide-3', 'guide-2', 'guide-1']);
  assert.ok(!section.includes('tool trends'));
});

test('SEO 403 falls back to the bounded briefing feed without leaking the transport host', async () => {
  const data = await loadSnapshot({mainOrigin:'https://data.invalid',fetchImpl: async url => {
    if (url.pathname === '/api/guides') return new Response(null,{status:403});
    if (url.pathname === '/api/seo/opportunities') return new Response(null,{status:404});
    if (url.pathname === '/api/briefing') return Response.json({guides:snapshot.guides});
    if (url.pathname === '/api/board') return Response.json(snapshot.board);
    return Response.json({items:snapshot.tools});
  }});
  const output=renderSnapshotSection(data);
  assert.match(output,/Latest Bilingual Research Guides/);
  assert.doesNotMatch(output,/data\.invalid/);
});

test('renders Rising Search Opportunities matrix and strips untrusted hosts', () => {
  const output = renderSnapshotSection({
    ...snapshot,
    opportunities: {
      distributionKit: {
        items: [{
          term: 'ai api pricing calculator',
          surfaces: {
            toolUrl: 'https://www.qyqr.site/tools/ai-api-cost-calculator',
            guideUrlEn: 'https://seo.qyqr.site/en/guides/ai-api-pricing-a1',
          },
          linkedVideo: { url: 'https://youtu.be/dQw4w9WgXcQ' },
        }, {
          term: 'blocked host test',
          surfaces: { toolUrl: 'https://evil.example/phish' },
        }],
      },
    },
  });
  assert.match(output, /Rising Search Opportunities & Multi-Surface Matrix/);
  assert.match(output, /\[Live Tool \/ Radar\]\(https:\/\/www\.qyqr\.site\/tools\/ai-api-cost-calculator\)/);
  assert.match(output, /\[YouTube\]\(https:\/\/youtu\.be\/dQw4w9WgXcQ\)/);
  assert.doesNotMatch(output, /evil\.example/);
});

test('loadSnapshot falls back to SEO_FALLBACK_ORIGIN on 403 without leaking workers.dev host', async () => {
  const data = await loadSnapshot({
    seoOrigin: 'https://seo.qyqr.site',
    seoFallbackOrigin: 'https://breakout-seo.demo.workers.dev',
    fetchImpl: async url => {
      if (url.hostname === 'seo.qyqr.site') return new Response(null, { status: 403 });
      if (url.pathname === '/api/guides') return Response.json({ guides: snapshot.guides });
      if (url.pathname === '/api/seo/opportunities') {
        return Response.json({
          distributionKit: {
            items: [{
              term: 'ai api pricing calculator',
              surfaces: { toolUrl: 'https://www.qyqr.site/tools/ai-api-cost-calculator', guideUrlEn: 'https://seo.qyqr.site/en/guides/trend-guide' },
            }],
          },
        });
      }
      if (url.pathname === '/api/board') return Response.json(snapshot.board);
      return Response.json({ items: snapshot.tools });
    },
  });
  const output = renderSnapshotSection(data);
  assert.match(output, /Latest Bilingual Research Guides/);
  assert.match(output, /Rising Search Opportunities & Multi-Surface Matrix/);
  assert.doesNotMatch(output, /workers\.dev/);
});
