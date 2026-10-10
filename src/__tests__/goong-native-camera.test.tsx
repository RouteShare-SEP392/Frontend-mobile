/* eslint-disable @typescript-eslint/no-require-imports -- Native SDK mocks load primitives inside the mock factory. */
import React from 'react';
import { render, act } from '@testing-library/react-native';
import { GoongMapLibreMap } from '../components/map/goong-maplibre-map.native';
const mockUnproject = jest.fn();
const mockFitBounds = jest.fn();
let mockProps: {
  onLayout: (e: unknown) => void;
  onRegionDidChange: (e: unknown) => Promise<void>;
  onDidFinishLoadingStyle: () => void;
};
jest.mock('@maplibre/maplibre-react-native', () => {
  const R = require('react');
  const { View } = require('react-native');
  return {
    Map: R.forwardRef(
      (p: typeof mockProps & { children: React.ReactNode }, ref: React.Ref<unknown>) => {
        mockProps = p;
        R.useImperativeHandle(ref, () => ({
          unproject: mockUnproject,
          getZoom: () => Promise.resolve(14),
        }));
        return <View>{p.children}</View>;
      },
    ),
    Camera: R.forwardRef((_p: unknown, ref: React.Ref<unknown>) => {
      R.useImperativeHandle(ref, () => ({ jumpTo: jest.fn(), fitBounds: mockFitBounds }));
      return null;
    }),
    GeoJSONSource: View,
    Layer: () => null,
    Marker: View,
  };
});
it('leaves space around endpoint markers so the panel cannot clip them', async () => {
  mockFitBounds.mockClear();
  await render(
    <GoongMapLibreMap
      center={{ latitude: 10.8, longitude: 106.7 }}
      markers={[
        { latitude: 10.8, longitude: 106.7, color: '#1f5c45' },
        { latitude: 10.9, longitude: 106.8, color: '#d97706' },
      ]}
      fitPadding={{ top: 24, bottom: 900, left: 24, right: 24 }}
    />,
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  expect(mockFitBounds).toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({
      padding: expect.objectContaining({ top: 36, bottom: 912 }),
    }),
  );
});
jest.mock('@/constants/map-tiles', () => ({
  getGoongMaptilesKey: () => 'key',
  getGoongStyleUrl: () => 'style',
}));
jest.mock('@/utils/goong-style-cache', () => ({
  getCachedGoongStyle: () => ({ version: 8, layers: [], sources: {} }),
  preloadGoongMapStyle: jest.fn(),
}));
jest.mock('@/utils/map-perf-log', () => ({
  mapPerfStart: jest.fn(),
  mapPerfMark: jest.fn(),
  mapPerfEnd: jest.fn(),
}));
it('captures the camera event before await so pooled events cannot break pin updates', async () => {
  let resolve!: (point: number[]) => void;
  mockUnproject.mockReturnValue(
    new Promise((r) => {
      resolve = r;
    }),
  );
  const onIdle = jest.fn();
  await render(
    <GoongMapLibreMap center={{ latitude: 10.8, longitude: 106.7 }} onCameraIdle={onIdle} />,
  );
  await act(async () =>
    mockProps.onLayout({ nativeEvent: { layout: { width: 400, height: 1000 } } }),
  );
  const event: { nativeEvent: { zoom: number } | null } = { nativeEvent: { zoom: 14 } };
  let pending!: Promise<void>;
  await act(async () => {
    pending = mockProps.onRegionDidChange(event);
  });
  event.nativeEvent = null;
  await act(async () => {
    resolve([106.7, 10.8]);
    await pending;
  });
  expect(onIdle).toHaveBeenCalledWith({ center: { latitude: 10.8, longitude: 106.7 }, zoom: 14 });
});
