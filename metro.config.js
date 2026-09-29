const https = require('https');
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
const GOONG_ORIGIN = 'https://tiles.goong.io';

function shouldRewriteGoongBody(targetPath, contentType) {
  return targetPath.endsWith('.json') || (contentType && contentType.includes('json'));
}

function rewriteGoongUrls(body) {
  return body
    .replaceAll(GOONG_ORIGIN, GOONG_PROXY_PUBLIC_BASE)
    .replaceAll('http://tiles.goong.io', GOONG_PROXY_PUBLIC_BASE);
}

config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    const url = req.url ?? '';
    if (!url.startsWith('/goong-proxy/')) {
      return middleware(req, res, next);
    }

    const targetPath = url.replace(/^\/goong-proxy/, '') || '/';
    const targetUrl = `${GOONG_ORIGIN}${targetPath}`;

    https
      .get(targetUrl, (proxyRes) => {
        const contentType = proxyRes.headers['content-type'] ?? '';
        const rewrite = shouldRewriteGoongBody(targetPath, contentType);

        const chunks = [];
        proxyRes.on('data', (chunk) => chunks.push(chunk));
        proxyRes.on('end', () => {
          let body = Buffer.concat(chunks);
          if (rewrite) {
            body = Buffer.from(rewriteGoongUrls(body.toString('utf8')), 'utf8');
          }

          const headers = { ...proxyRes.headers };
          delete headers['content-encoding'];
          delete headers['content-length'];
          delete headers['transfer-encoding'];

          res.writeHead(proxyRes.statusCode ?? 502, {
            ...headers,
            'Content-Type': contentType || headers['content-type'] || 'application/octet-stream',
            'Content-Length': body.length,
            'Access-Control-Allow-Origin': '*',
          });
          res.end(body);
        });
      })
      .on('error', (err) => {
        res.statusCode = 502;
        res.end(`Goong proxy error: ${err.message}`);
      });
  };
};

module.exports = withNativeWind(config, { input: './global.css' });
