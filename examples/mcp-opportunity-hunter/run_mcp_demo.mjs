#!/usr/bin/env node
/**
 * Zero-dependency Node 20+ demo calling Breakout's Remote MCP server
 * (https://www.qyqr.site/mcp) over Streamable HTTP JSON-RPC 2.0.
 *
 * Usage:
 *   node run_mcp_demo.mjs
 *   node run_mcp_demo.mjs US 5
 */

const MCP_URL = 'https://www.qyqr.site/mcp';
const region = (process.argv[2] || '').toUpperCase();
const limit = Math.max(1, Math.min(20, Number.parseInt(process.argv[3] || '5', 10) || 5));

async function callMcp(method, params = {}) {
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`MCP HTTP ${res.status}`);
  return res.json();
}

async function main() {
  const tools = await callMcp('tools/list');
  const names = (tools.result?.tools || []).map(t => t.name);
  console.log('Available Breakout MCP tools:', names.join(', '));

  const call = await callMcp('tools/call', {
    name: 'get_breakout_trends',
    arguments: { ...(region ? { region } : {}), growth: 1000, hideNews: true, limit },
  });
  const text = call.result?.content?.[0]?.text || '{}';
  const payload = JSON.parse(text);
  console.log(`\nSnapshot: ${payload.day} | Scope: ${payload.region} | Matching: ${payload.totalMatching}\n`);
  for (const item of payload.items || []) {
    console.log(`#${item.rank} ${item.term} (+${item.growthPct}%, ${item.regions.join(',')}, vol ${item.volumeFloor}+)`);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
