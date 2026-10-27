const { Buffer } = require('node:buffer');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createGoongProxy } = require('./goong-proxy.cjs');
const origin = 'http://10.0.2.2:8081/goong-proxy';
test('coalesces concurrent glyph requests and reuses identical binary data', async () => {
  let calls = 0;
  const bytes = Buffer.from([0, 255, 31, 139, 100]);
  const proxy = createGoongProxy({
    publicBase: origin,
    load: async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 5));
      return { status: 200, headers: { 'content-type': 'application/x-protobuf' }, body: bytes };
    },
  });
  const [a, b] = await Promise.all([
    proxy.get('/fonts/Roboto/0-255.pbf?k=one'),
    proxy.get('/fonts/Roboto/0-255.pbf?k=one'),
  ]);
  assert.equal(calls, 1);
  assert.deepEqual(a.body, bytes);
  assert.deepEqual(b.body, bytes);
  assert.equal((await proxy.get('/fonts/Roboto/0-255.pbf?k=one')).cache, 'HIT');
  assert.equal(calls, 1);
  await proxy.get('/fonts/Roboto/0-255.pbf?k=two');
  assert.equal(calls, 2);
});
test('expires and bounds cache; does not retain errors or no-store responses', async () => {
  let now = 0,
    calls = 0;
  const proxy = createGoongProxy({
    publicBase: origin,
    now: () => now,
    ttlMs: 10,
    maxEntries: 1,
    maxCacheBytes: 10,
    load: async (path) => ({
      status: ++calls === 1 ? 503 : 200,
      headers: { 'cache-control': path === '/private' ? 'no-store' : 'max-age=100' },
      body: Buffer.from('ok'),
    }),
  });
  assert.equal((await proxy.get('/a')).status, 503);
  await proxy.get('/a');
  assert.equal(calls, 2);
  await proxy.get('/a');
  assert.equal(calls, 2);
  now = 11;
  await proxy.get('/a');
  assert.equal(calls, 3);
  await proxy.get('/b');
  await proxy.get('/a');
  assert.equal(calls, 5);
  await proxy.get('/private');
  await proxy.get('/private');
  assert.equal(calls, 7);
});
test('bounds upstream wait, recovers after timeout, and never returns internal errors', async () => {
  let calls = 0;
  const proxy = createGoongProxy({
    publicBase: origin,
    timeoutMs: 10,
    load: async () => {
      if (++calls === 1) return new Promise(() => {});
      return { status: 200, headers: {}, body: Buffer.from('ok') };
    },
  });
  const failed = await proxy.get('/font');
  assert.equal(failed.status, 504);
  assert(!failed.body.toString().includes('api_key'));
  assert.equal((await proxy.get('/font')).status, 200);
});
test('rewrites JSON URLs without invalid encoding or upstream length headers', async () => {
  const proxy = createGoongProxy({
    publicBase: origin,
    load: async () => ({
      status: 200,
      headers: {
        'content-type': 'application/json',
        'content-encoding': 'gzip',
        'content-length': '999',
        etag: 'original',
      },
      body: Buffer.from(
        JSON.stringify({ glyphs: 'https://tiles.goong.io/fonts/{fontstack}/{range}.pbf' }),
      ),
    }),
  });
  const r = await proxy.get('/style.json?api_key=redacted');
  assert(JSON.parse(r.body).glyphs.startsWith(origin));
  assert.equal(r.headers['content-encoding'], undefined);
  assert.equal(r.headers.etag, undefined);
  assert.equal(Number(r.headers['content-length']), r.body.length);
});

test('private glyph opt-in is memory-only, URL/key partitioned and excludes private styles/no-store', async () => {
  let calls = 0;
  const proxy = createGoongProxy({
    publicBase: origin,
    privateGlyphCache: true,
    load: async (path) => {
      calls++;
      return {
        status: 200,
        headers: {
          'cache-control': path.includes('no-store') ? 'private, no-store' : 'private, max-age=300',
        },
        body: Buffer.from(path.includes('.json') ? '{}' : 'font'),
      };
    },
  });
  const font = '/fonts/Roboto%20Regular/0-255.pbf?api_key=one';
  await proxy.get(font);
  assert.equal((await proxy.get(font)).cache, 'HIT');
  assert.equal(calls, 1);
  await proxy.get(font.replace('one', 'two'));
  assert.equal(calls, 2);
  await proxy.get('/style.json');
  await proxy.get('/style.json');
  assert.equal(calls, 4);
  await proxy.get(font + '&no-store=true');
  await proxy.get(font + '&no-store=true');
  assert.equal(calls, 6);
});

test('evicts by byte budget and does not retain an oversized cache item', async () => {
  let calls = 0;
  const proxy = createGoongProxy({
    publicBase: origin,
    maxEntries: 10,
    maxCacheBytes: 3,
    load: async (path) => {
      calls++;
      return { status: 200, headers: {}, body: Buffer.from(path === '/large' ? 'large' : 'ok') };
    },
  });
  await proxy.get('/a');
  await proxy.get('/b');
  await proxy.get('/a');
  assert.equal(calls, 3);
  await proxy.get('/large');
  await proxy.get('/large');
  assert.equal(calls, 5);
});
