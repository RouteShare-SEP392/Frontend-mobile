const { Buffer } = require('node:buffer');
const GOONG_ORIGIN = 'https://tiles.goong.io';
const PREFIX = '/goong-proxy';
const MAX_ASSET_BYTES = 4 * 1024 * 1024;

// Fetch decodes HTTP compression; all returned bodies use decoded bytes.
async function loadAsset(path, signal) {
  const response = await fetch(`${GOONG_ORIGIN}${path}`, { signal, redirect: 'error' });
  const headers = Object.fromEntries(response.headers.entries());
  if (response.status !== 200) {
    await response.body?.cancel();
    return { status: response.status, headers, body: Buffer.alloc(0) };
  }
  const reader = response.body?.getReader();
  const chunks = [];
  let size = 0;
  if (reader) {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_ASSET_BYTES) {
          await reader.cancel();
          throw new Error('Asset too large');
        }
        chunks.push(Buffer.from(value));
      }
    } finally {
      reader.releaseLock();
    }
  }
  return { status: 200, headers, body: Buffer.concat(chunks, size) };
}

function createGoongProxy({
  publicBase,
  load = loadAsset,
  now = Date.now,
  timeoutMs = 8000,
  ttlMs = 5 * 60 * 1000,
  maxEntries = 256,
  maxCacheBytes = 32 * 1024 * 1024,
  privateGlyphCache = false,
} = {}) {
  if (!publicBase) throw new Error('Goong proxy public base is required');
  const cache = new Map(),
    pending = new Map();
  let cachedBytes = 0;
  const remove = (key) => {
    const old = cache.get(key);
    if (old) {
      cachedBytes -= old.value.body.length;
      cache.delete(key);
    }
  };
  const failure = (status) => ({
    status,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    body: Buffer.from(
      status === 504
        ? 'Goong phản hồi chậm. Vui lòng thử lại.'
        : 'Chưa tải được tài nguyên Goong. Vui lòng thử lại.',
    ),
    cache: 'MISS',
  });

  async function get(path) {
    if (!path.startsWith('/') || path.startsWith('//') || path.length > 8192) return failure(400);
    const hit = cache.get(path);
    if (hit && hit.expires > now()) {
      cache.delete(path);
      cache.set(path, hit);
      return { ...hit.value, cache: 'HIT' };
    }
    if (hit) remove(path);
    if (pending.has(path)) return { ...(await pending.get(path)), cache: 'SHARED' };
    const promise = (async () => {
      const controller = new AbortController();
      let timedOut = false,
        timer;
      try {
        const deadline = new Promise((_, reject) => {
          timer = setTimeout(() => {
            timedOut = true;
            controller.abort();
            reject(new Error('Deadline'));
          }, timeoutMs);
        });
        const upstream = await Promise.race([load(path, controller.signal), deadline]);
        if (upstream.status !== 200)
          return failure(upstream.status >= 400 && upstream.status <= 599 ? upstream.status : 502);
        let body = upstream.body;
        const contentType = upstream.headers['content-type'] || 'application/octet-stream';
        const json = path.split('?')[0].endsWith('.json') || contentType.includes('json');
        if (json) {
          const text = body.toString('utf8');
          JSON.parse(text);
          body = Buffer.from(
            text
              .replaceAll(GOONG_ORIGIN, publicBase)
              .replaceAll('http://tiles.goong.io', publicBase),
          );
        }
        const headers = {
          'content-type': contentType,
          'content-length': String(body.length),
          'access-control-allow-origin': '*',
        };
        if (upstream.headers['cache-control'])
          headers['cache-control'] = upstream.headers['cache-control'];
        const result = { status: 200, headers, body, cache: 'MISS' };
        const control = upstream.headers['cache-control'] || '';
        const maxAge = control.match(/(?:^|,)\s*max-age\s*=\s*"?(\d+)/i);
        const lifetime = Math.min(ttlMs, maxAge ? Number(maxAge[1]) * 1000 : ttlMs);
        // This opt-in is for standard font glyphs in one developer's Metro
        // process only. Keep the provider's private response header and URL/key
        // partition; never extend the exception to styles or user resources.
        const privateGlyph =
          privateGlyphCache && /^\/fonts\/[^/]+\/\d+-\d+\.pbf$/.test(path.split('?')[0]);
        if (
          lifetime > 0 &&
          !/(?:no-store|no-cache)/i.test(control) &&
          (!/private/i.test(control) || privateGlyph) &&
          body.length <= maxCacheBytes
        ) {
          while (
            cache.size &&
            (cache.size >= maxEntries || cachedBytes + body.length > maxCacheBytes)
          )
            remove(cache.keys().next().value);
          if (maxEntries > 0) {
            cache.set(path, { value: result, expires: now() + lifetime });
            cachedBytes += body.length;
          }
        }
        return result;
      } catch {
        return failure(timedOut ? 504 : 502);
      } finally {
        clearTimeout(timer);
      }
    })();
    pending.set(path, promise);
    try {
      return await promise;
    } finally {
      pending.delete(path);
    }
  }

  function middleware(fallback) {
    return (req, res, next) => {
      const url = req.url || '';
      if (!url.startsWith(PREFIX + '/')) return fallback(req, res, next);
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow: 'GET, HEAD' });
        res.end();
        return;
      }
      void get(url.slice(PREFIX.length)).then((result) => {
        if (res.destroyed || res.writableEnded) return;
        res.writeHead(result.status, { ...result.headers, 'X-Goong-Proxy-Cache': result.cache });
        res.end(req.method === 'HEAD' ? undefined : result.body);
      });
    };
  }
  return { get, middleware };
}
module.exports = { createGoongProxy };
