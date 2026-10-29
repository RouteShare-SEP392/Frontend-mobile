const GOONG_HTTPS = 'https://tiles.goong.io';
const GOONG_HTTP = 'http://tiles.goong.io';

/** Point every Goong CDN URL in a loaded style at the Metro dev proxy (emulator-friendly). */
export function rewriteGoongStyleForMetroProxy<T>(style: T, proxyBase: string): T {
  const base = proxyBase.replace(/\/$/, '');
  return walkReplace(style, (value) => {
    if (value.startsWith(GOONG_HTTPS)) {
      return base + value.slice(GOONG_HTTPS.length);
    }
    if (value.startsWith(GOONG_HTTP)) {
      return base + value.slice(GOONG_HTTP.length);
    }
    return value;
  }) as T;
}

function walkReplace(value: unknown, replace: (s: string) => string): unknown {
  if (typeof value === 'string') return replace(value);
  if (Array.isArray(value)) return value.map((item) => walkReplace(item, replace));
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      out[key] = walkReplace(child, replace);
    }
    return out;
  }
  return value;
}
