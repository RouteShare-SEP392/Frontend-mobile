import { preloadGoongMapStyle, getCachedGoongStyle } from '@/utils/goong-style-cache.native';
import { rewriteGoongStyleForMetroProxy } from '@/utils/goong-url-rewrite';

jest.mock('@/constants/map-tiles', () => ({
  getGoongStyleUrl: () => 'https://tiles.goong.io/style.json',
  shouldUseGoongMetroProxy: () => false,
}));
jest.mock('@/constants/goong-preview-style.native', () => ({
  getRoutePreviewMapStyle: () => 'https://tiles.goong.io/style.json',
}));

it('rewrites sprite, glyph and source URLs for the Metro proxy without changing its input', () => {
  const style = {
    sprite: 'https://tiles.goong.io/assets/sprite',
    glyphs: 'https://tiles.goong.io/assets/fonts/{fontstack}/{range}.pbf',
    sources: { base: { url: 'https://tiles.goong.io/data/base.json' } },
  };
  const out = rewriteGoongStyleForMetroProxy(style, 'http://10.0.2.2:8081/goong-proxy');
  expect(out.sprite).toBe('http://10.0.2.2:8081/goong-proxy/assets/sprite');
  expect(out.glyphs).toContain('/goong-proxy/assets/fonts/');
  expect(out.sources.base.url).toContain('/goong-proxy/data/base.json');
  expect(style.sources.base.url).toBe('https://tiles.goong.io/data/base.json');
});

it('removes invalid singleton dash arrays before caching the native style and preserves valid patterns', async () => {
  const style = {
    version: 8,
    sources: {},
    layers: [
      ...['tunnel-major', 'road-major', 'bridge-major'].map((id) => ({
        id,
        type: 'line',
        source: 'roads',
        paint: { 'line-dasharray': [1], 'line-color': '#fff' },
      })),
      { id: 'ferry', type: 'line', source: 'roads', paint: { 'line-dasharray': [2, 2] } },
      {
        id: 'paths',
        type: 'line',
        source: 'roads',
        paint: {
          'line-dasharray': {
            stops: [
              [0, [1, 0]],
              [15, [1.75, 1]],
            ],
          },
        },
      },
    ],
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => style });
  try {
    const result = await preloadGoongMapStyle();
    for (const layer of result!.layers.slice(0, 3)) {
      expect(layer).toHaveProperty('paint.line-color', '#fff');
      expect(layer).not.toHaveProperty('paint.line-dasharray');
    }
    expect(result!.layers.slice(3)).toEqual(style.layers.slice(3));
    expect(style.layers[0].paint['line-dasharray']).toEqual([1]);
    // Nothing to drop here, so the lite preview keeps the same layers.
    expect(getCachedGoongStyle('preview')).toEqual(result);
    expect(getCachedGoongStyle('full')).toBe(result);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

it('serves preview maps a lite style without POI, shields, one-way arrows or 3D buildings', async () => {
  const layer = (id: string, type: string) => ({ id, type, source: 'base' });
  const style = {
    version: 8,
    sources: {},
    layers: [
      layer('road-major', 'line'),
      layer('highway-name-major', 'symbol'),
      layer('place-city', 'symbol'),
      layer('poi-scalerank-1', 'symbol'),
      layer('highway-shield-1', 'symbol'),
      layer('highway-name-minor', 'symbol'),
      layer('road-oneway-spaced-large', 'symbol'),
      layer('river-name-1', 'symbol'),
      layer('place-village', 'symbol'),
      layer('building-3d', 'fill-extrusion'),
    ],
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => style });
  try {
    let cache!: typeof import('@/utils/goong-style-cache.native');
    jest.isolateModules(() => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      cache = require('@/utils/goong-style-cache.native');
    });
    await cache.preloadGoongMapStyle();
    const ids = (variant: 'preview' | 'full') =>
      cache.getCachedGoongStyle(variant)!.layers.map((l) => l.id);
    expect(ids('preview')).toEqual(['road-major', 'highway-name-major', 'place-city']);
    expect(ids('full')).toHaveLength(style.layers.length);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
