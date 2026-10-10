import { getGoongStyleUrl, shouldUseGoongMetroProxy } from '../constants/map-tiles.native';
jest.mock('@/utils/metro-host', () => ({ getMetroEmbedBaseUrl: () => 'http://10.0.2.2:8081' }));
const originalDev = __DEV__;
const originalFlag = process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY;
afterEach(() => {
  (globalThis as unknown as { __DEV__: boolean }).__DEV__ = originalDev;
  if (originalFlag === undefined) delete process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY;
  else process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY = originalFlag;
});
it('never depends on Metro in a production Android build', () => {
  (globalThis as unknown as { __DEV__: boolean }).__DEV__ = false;
  process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY = 'true';
  expect(shouldUseGoongMetroProxy()).toBe(false);
  expect(getGoongStyleUrl()).toMatch(/^https:\/\/tiles\.goong\.io/);
});
