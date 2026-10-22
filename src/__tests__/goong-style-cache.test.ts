import { preloadGoongMapStyle, getCachedGoongStyle } from '@/utils/goong-style-cache.native';

jest.mock('@/constants/map-tiles', () => ({
  getGoongStyleUrl: () => 'https://tiles.goong.io/style.json',
}));
jest.mock('@/constants/goong-preview-style.native', () => ({
  getRoutePreviewMapStyle: () => 'https://tiles.goong.io/style.json',
}));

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
    expect(getCachedGoongStyle('preview')).toBe(result);
    expect(getCachedGoongStyle('full')).toBe(result);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
