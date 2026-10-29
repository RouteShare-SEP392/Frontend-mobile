import { getGoongStyleUrl, shouldUseGoongMetroProxy } from '../constants/map-tiles.native';
import { getRoutePreviewMapStyle } from '../constants/goong-preview-style.native';
jest.mock('@/utils/metro-host', () => ({ getMetroEmbedBaseUrl: () => 'http://10.0.2.2:8081' }));
const originalDev = __DEV__;
const originalFlag = process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY;
const originalMapboxToken = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
afterEach(() => {
  (globalThis as unknown as { __DEV__: boolean }).__DEV__ = originalDev;
  if (originalFlag === undefined) delete process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY;
  else process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY = originalFlag;
  if (originalMapboxToken === undefined) delete process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
  else process.env.EXPO_PUBLIC_MAPBOX_TOKEN = originalMapboxToken;
});
it('keeps the preview on Goong when a legacy Mapbox token is configured', () => {
  (globalThis as unknown as { __DEV__: boolean }).__DEV__ = false;
  process.env.EXPO_PUBLIC_MAPBOX_TOKEN = 'legacy-mapbox-token';
  const style = JSON.stringify(getRoutePreviewMapStyle());
  expect(style).toContain('tiles.goong.io');
  expect(style).not.toContain('mapbox.com');
  expect(style).not.toContain('legacy-mapbox-token');
});
it('never depends on Metro in a production Android build', () => {
  (globalThis as unknown as { __DEV__: boolean }).__DEV__ = false;
  process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY = 'true';
  expect(shouldUseGoongMetroProxy()).toBe(false);
  expect(getGoongStyleUrl()).toMatch(/^https:\/\/tiles\.goong\.io/);
});
