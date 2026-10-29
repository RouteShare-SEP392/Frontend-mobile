const { createGoongProxy } = require('./scripts/goong-proxy.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Expo Router's require.context sweeps every file under app/ to detect
// routes, including test files colocated next to the screens they test.
// Keep those out of the app bundle — they pull in Node-only APIs (e.g.
// @testing-library/react-native's logger) that don't exist at runtime.
// Expo's default blockList already excludes __tests__/ folders; extend it
// (don't replace it) to also exclude *.test.* / *.spec.* filenames.
const defaultBlockList = Array.isArray(config.resolver.blockList)
  ? config.resolver.blockList
  : [config.resolver.blockList].filter(Boolean);
config.resolver.blockList = [...defaultBlockList, /\.test\.[jt]sx?$/, /\.spec\.[jt]sx?$/];

// Bundled Goong assets for Android WebView (cannot load external CDN scripts).
config.resolver.assetExts.push('bundle');

// Proxy Goong tiles through Metro when Android emulator DNS fails to resolve tiles.goong.io.
// Android emulator reaches host Metro at 10.0.2.2 (must match getMetroEmbedBaseUrl()).
const GOONG_PROXY_PUBLIC_BASE = 'http://10.0.2.2:8081/goong-proxy';
const goongProxy = createGoongProxy({
  publicBase: GOONG_PROXY_PUBLIC_BASE,
  privateGlyphCache: true,
});
function handleMapPerfLog(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end();
  }
  let size = 0;
  const chunks = [];
  req.on('data', (chunk) => {
    size += chunk.length;
    if (size > 256 * 1024) return req.destroy();
    chunks.push(chunk);
  });
  req.on('end', () => {
    try {
      const entries = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (!Array.isArray(entries)) throw new Error('expected array');
      const file = path.join(__dirname, '.logs', 'map-perf.log');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.appendFileSync(file, entries.map((entry) => JSON.stringify(entry)).join('\n') + '\n');
      res.statusCode = 204;
    } catch {
      res.statusCode = 400;
    }
    res.end();
  });
}
config.server.enhanceMiddleware = (middleware) => {
  const proxyMiddleware = goongProxy.middleware(middleware);
  return (req, res, next) =>
    req.url === '/__map-perf-log' ? handleMapPerfLog(req, res) : proxyMiddleware(req, res, next);
};

module.exports = withNativeWind(config, { input: './global.css' });
