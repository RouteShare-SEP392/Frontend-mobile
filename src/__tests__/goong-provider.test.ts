import { getRoutePreviewMapStyle } from '../constants/goong-preview-style.native';
const mockGoongKey = 'goong-test-key';
jest.mock('@/constants/map-tiles.native', () => ({
  getGoongMaptilesKey: () => mockGoongKey,
  getGoongStyleUrl: () => 'https://tiles.goong.io/assets/goong_map_web.json?api_key=goong-test-key',
}));
jest.mock('@/constants/mapbox-access-token', () => ({
  getMapboxAccessToken: () => 'legacy-mapbox-token',
}));
it('uses Goong even if a legacy Mapbox token exists', () => {
  const style = JSON.stringify(getRoutePreviewMapStyle());
  expect(style).toContain('goong.io');
  expect(style).not.toContain('mapbox.com');
});
