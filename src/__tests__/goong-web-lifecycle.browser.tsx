/** @jest-environment jsdom */
/* eslint-disable @typescript-eslint/no-require-imports -- The browser harness/mocks require test-local module loading. */
import React, { act } from 'react';
import { GoongInteractiveMap } from '../components/map/goong-interactive-map.web';
const { createRoot } = require('react-dom/client') as {
  createRoot(node: HTMLElement): { render(element: React.ReactNode): void; unmount(): void };
};
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

const mockMap = {
  on: jest.fn(),
  off: jest.fn(),
  remove: jest.fn(),
  loaded: () => true,
  getSource: jest.fn(),
  getLayer: jest.fn(),
  addSource: jest.fn(),
  addLayer: jest.fn(),
  removeSource: jest.fn(),
  removeLayer: jest.fn(),
  fitBounds: jest.fn(),
  jumpTo: jest.fn(),
  easeTo: jest.fn(),
  getCenter: () => ({ lat: 10.8, lng: 106.7 }),
  getZoom: () => 14,
  unproject: jest.fn(() => ({ lat: 10.81, lng: 106.71 })),
  resize: jest.fn(),
  dragPan: { enable: jest.fn(), disable: jest.fn() },
  scrollZoom: { enable: jest.fn(), disable: jest.fn() },
  setPaintProperty: jest.fn(),
};
const mockCreateMap = jest.fn(() => mockMap);
let mockKey = 'test-key';
jest.mock('@goongmaps/goong-js', () => ({
  __esModule: true,
  default: {
    Map: function () {
      return mockCreateMap();
    },
  },
}));
jest.mock('@goongmaps/goong-js/dist/goong-js.css', () => ({}));
jest.mock('@/components/map/top-down-motorbike', () => ({ TopDownMotorbike: () => null }));
jest.mock('@/constants/map-tiles', () => ({
  getGoongMaptilesKey: () => mockKey,
  getGoongStyleUrl: () => 'test-style',
}));
jest.mock('react-native', () => {
  const R = require('react');
  return {
    View: R.forwardRef((p: { children?: React.ReactNode }, ref: React.Ref<HTMLDivElement>) =>
      R.createElement('div', { ref }, p.children),
    ),
    Text: (p: { children?: React.ReactNode }) => R.createElement('span', null, p.children),
    Pressable: (p: { children?: React.ReactNode; onPress?: () => void }) =>
      R.createElement('button', { onClick: p.onPress }, p.children),
    StyleSheet: { create: (s: unknown) => s, absoluteFillObject: {} },
  };
});

it('shows a Vietnamese configuration message instead of mounting a different provider', async () => {
  mockKey = '';
  mockCreateMap.mockClear();
  const node = document.createElement('div');
  document.body.appendChild(node);
  const root = createRoot(node);
  await act(async () =>
    root.render(<GoongInteractiveMap center={{ latitude: 10, longitude: 106 }} />),
  );
  expect(node.textContent).toMatch(/Bản đồ chưa được cấu hình/);
  expect(mockCreateMap).not.toHaveBeenCalled();
  await act(async () => root.unmount());
  node.remove();
  mockKey = 'test-key';
});

it('re-resolves the pin at the visible map center after the panel settles', async () => {
  const node = document.createElement('div');
  document.body.appendChild(node);
  const root = createRoot(node);
  const onIdle = jest.fn();
  const center = { latitude: 10.8, longitude: 106.7 };
  await act(async () =>
    root.render(
      <GoongInteractiveMap
        center={center}
        height={1000}
        cameraMode="picker"
        fitPadding={{ top: 80, bottom: 140 }}
        onCameraIdle={onIdle}
      />,
    ),
  );
  onIdle.mockClear();
  mockMap.unproject.mockClear();
  await act(async () =>
    root.render(
      <GoongInteractiveMap
        center={center}
        height={1000}
        cameraMode="picker"
        fitPadding={{ top: 80, bottom: 500 }}
        onCameraIdle={onIdle}
      />,
    ),
  );
  expect(mockMap.unproject).toHaveBeenCalledWith([200, 290]);
  expect(onIdle).toHaveBeenCalledWith({ center: { latitude: 10.81, longitude: 106.71 }, zoom: 14 });
  await act(async () => root.unmount());
  node.remove();
});

it('keeps one map instance when route and panel padding change', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  mockCreateMap.mockClear();
  mockMap.remove.mockClear();
  const node = document.createElement('div');
  document.body.appendChild(node);
  const root = createRoot(node);
  const center = { latitude: 10.8, longitude: 106.7 };
  await act(async () => root.render(<GoongInteractiveMap center={center} />));
  await act(async () =>
    root.render(
      <GoongInteractiveMap
        center={center}
        polyline={[center, { latitude: 10.9, longitude: 106.8 }]}
        fitPadding={{ bottom: 500 }}
      />,
    ),
  );
  expect(mockCreateMap).toHaveBeenCalledTimes(1);
  expect(mockMap.remove).not.toHaveBeenCalled();
  expect(mockMap.fitBounds).toHaveBeenLastCalledWith(
    expect.anything(),
    expect.objectContaining({ padding: expect.objectContaining({ bottom: 512 }) }),
  );
  await act(async () => root.unmount());
  expect(mockMap.remove).toHaveBeenCalledTimes(1);
  node.remove();
});
