import assert from 'node:assert/strict';
import test from 'node:test';
import { forwardMessage } from '../bin/owlly-mcp.mjs';

test('forwards JSON-RPC request with Bearer token and MCP headers', async () => {
  let captured = null;
  const out = await forwardMessage('{"jsonrpc":"2.0","id":1,"method":"tools/list"}', {
    endpoint: 'https://app.getowlly.jp/api/mcp',
    token: 'owlly_sk_test123',
    locale: 'ja',
    fetchImpl: async (url, init) => {
      captured = { url, init };
      return new Response('{"jsonrpc":"2.0","id":1,"result":{"tools":[]}}', { status: 200 });
    }
  });
  assert.equal(captured.url, 'https://app.getowlly.jp/api/mcp');
  assert.equal(captured.init.headers.Authorization, 'Bearer owlly_sk_test123');
  assert.equal(captured.init.headers['Accept-Language'], 'ja');
  assert.equal(JSON.parse(out).id, 1);
});

test('suppresses stdout on JSON-RPC notifications (202 Accepted)', async () => {
  const out = await forwardMessage('{"jsonrpc":"2.0","method":"notifications/initialized"}', {
    endpoint: 'https://app.getowlly.jp/api/mcp',
    token: 'owlly_sk_test123',
    locale: '',
    fetchImpl: async () => new Response('', { status: 202 })
  });
  assert.equal(out, null);
});
