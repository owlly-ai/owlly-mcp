#!/usr/bin/env node
/**
 * Owlly MCP Stdio-to-Streamable-HTTP Bridge
 * Zero-dependency Node.js (>=18) bridge for stdio-only MCP clients (e.g. Claude Desktop).
 */
import { createInterface } from 'node:readline';

function parseArgs(argv) {
  let url = process.env.OWLLY_API_URL || 'https://app.getowlly.jp';
  let token = process.env.OWLLY_API_KEY || process.env.OWLLY_MCP_TOKEN || '';
  let locale = process.env.OWLLY_LOCALE || '';
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--url' && argv[i + 1]) url = argv[++i];
    else if (arg.startsWith('--url=')) url = arg.slice(6);
    else if (arg === '--token' && argv[i + 1]) token = argv[++i];
    else if (arg.startsWith('--token=')) token = arg.slice(8);
    else if (arg === '--locale' && argv[i + 1]) locale = argv[++i];
    else if (arg.startsWith('--locale=')) locale = arg.slice(9);
    else if (arg === '--help' || arg === '-h') {
      process.stderr.write(
        'Usage: owlly-mcp [--url https://app.getowlly.jp] [--token owlly_sk_...] [--locale ja|en|zh-CN|zh-TW|ko]\n'
      );
      process.exit(0);
    }
  }
  const base = url.replace(/\/+$/, '');
  const endpoint = base.endsWith('/api/mcp') ? base : `${base}/api/mcp`;
  return { endpoint, token: token.trim(), locale: locale.trim() };
}

export async function forwardMessage(line, { endpoint, token, locale, fetchImpl = globalThis.fetch }) {
  const trimmed = line.trim();
  if (!trimmed) return null;

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return JSON.stringify({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error' }
    });
  }

  const isNotification = parsed && typeof parsed === 'object' && !Array.isArray(parsed) && !('id' in parsed);
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'MCP-Protocol-Version': '2025-06-18'
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (locale) headers['Accept-Language'] = locale;

  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers,
      body: trimmed
    });
    if (res.status === 202 || isNotification) return null;
    const text = await res.text();
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const errObj = JSON.parse(text);
        if (errObj?.error?.message) return JSON.stringify(errObj);
        if (errObj?.error) msg = `${msg}: ${errObj.error}`;
      } catch {
        // ignore non-JSON upstream body
      }
      return JSON.stringify({
        jsonrpc: '2.0',
        id: parsed?.id ?? null,
        error: { code: -32000, message: msg }
      });
    }
    return text.trim() || null;
  } catch (err) {
    if (isNotification) return null;
    return JSON.stringify({
      jsonrpc: '2.0',
      id: parsed?.id ?? null,
      error: { code: -32000, message: `Transport error: ${err.message}` }
    });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const cfg = parseArgs(process.argv.slice(2));
  if (!cfg.token) {
    process.stderr.write(
      '[owlly-mcp] Warning: OWLLY_API_KEY is not set. Create a workspace token in Owlly -> Settings -> API & MCP.\n'
    );
  }
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of rl) {
    const out = await forwardMessage(line, cfg);
    if (out) process.stdout.write(`${out}\n`);
  }
}
