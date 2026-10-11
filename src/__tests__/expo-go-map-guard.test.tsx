/* eslint-disable @typescript-eslint/no-require-imports -- Exercise lazy native imports. */
import React from 'react';
import { render } from '@testing-library/react-native';
let mockExpoGo = true;
const mockTransform = jest.fn();
jest.mock('@/utils/runtime-app', () => ({ isExpoGo: () => mockExpoGo }));
jest.mock('@/constants/map-tiles', () => ({ shouldUseGoongMetroProxy: () => true }));
jest.mock('@/utils/metro-host', () => ({ getMetroEmbedBaseUrl: () => 'http://10.0.2.2:8081' }));
jest.mock('@maplibre/maplibre-react-native', () => {
  if (mockExpoGo) throw new Error('MLRNCameraModule missing in Expo Go');
  return { TransformRequestManager: { addUrlTransform: mockTransform } };
});
jest.mock('../components/map/goong-maplibre-map.native', () => {
  if (mockExpoGo) throw new Error('Native map renderer must not be imported in Expo Go');
  return { GoongMapLibreMap: () => null };
});
it('does not load MapLibre during app setup in Expo Go', () => {
  const { setupGoongMapLibre } = require('../utils/setup-goong-maplibre.native');
  expect(() => setupGoongMapLibre()).not.toThrow();
  expect(mockTransform).not.toHaveBeenCalled();
});
it('shows the development-build instruction without loading native map renderer', async () => {
  const { GoongInteractiveMap } = require('../components/map/goong-interactive-map.native');
  const screen = await render(
    <GoongInteractiveMap center={{ latitude: 10.8, longitude: 106.7 }} />,
  );
  expect(screen.getByText(/development build/)).toBeTruthy();
});
it('still initializes native map once in a development build', () => {
  mockExpoGo = false;
  const { setupGoongMapLibre } = require('../utils/setup-goong-maplibre.native');
  setupGoongMapLibre();
  setupGoongMapLibre();
  expect(mockTransform).toHaveBeenCalledTimes(1);
});
