import { rewriteGoongStyleForMetroProxy } from '@/utils/goong-url-rewrite';

describe('rewriteGoongStyleForMetroProxy', () => {
  it('rewrites sprite and nested source tiles URLs', () => {
    const style = {
      sprite: 'https://tiles.goong.io/assets/sprite',
      glyphs: 'https://tiles.goong.io/assets/fonts/{fontstack}/{range}.pbf',
      sources: {
        base: { url: 'https://tiles.goong.io/data/base.json' },
      },
    };
    const out = rewriteGoongStyleForMetroProxy(style, 'http://10.0.2.2:8081/goong-proxy');
    expect(out.sprite).toBe('http://10.0.2.2:8081/goong-proxy/assets/sprite');
    expect(out.glyphs).toContain('/goong-proxy/assets/fonts/');
    expect((out.sources as any).base.url).toContain('/goong-proxy/data/base.json');
  });
});
