import { getMapboxAccessToken } from '../constants/mapbox-access-token';
import { getMapboxTileUrlTemplate as nativeTileUrlTemplate } from '../constants/map-tiles.native';

describe('Mapbox token used by native route preview', () => {
  const originalToken = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
  const originalAccessToken = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
  afterEach(() => {
    if (originalToken === undefined) delete process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
    else process.env.EXPO_PUBLIC_MAPBOX_TOKEN = originalToken;
    if (originalAccessToken === undefined) delete process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
    else process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN = originalAccessToken;
  });
  it('prefers the configured primary token', () => {
    process.env.EXPO_PUBLIC_MAPBOX_TOKEN = 'primary';
    process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN = 'fallback';
    expect(getMapboxAccessToken()).toBe('primary');
  });
  it('supports the legacy token variable', () => {
    delete process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
    process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN = 'fallback';
    expect(getMapboxAccessToken()).toBe('fallback');
  });
  it('returns empty string for the Goong fallback when no token is configured', () => {
    delete process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
    delete process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
    expect(getMapboxAccessToken()).toBe('');
  });
  it('builds the iOS tile URL from the native map-tiles module', () => {
    process.env.EXPO_PUBLIC_MAPBOX_TOKEN = 'primary';
    expect(nativeTileUrlTemplate()).toContain('{z}/{x}/{y}@2x?access_token=primary');
  });
});
