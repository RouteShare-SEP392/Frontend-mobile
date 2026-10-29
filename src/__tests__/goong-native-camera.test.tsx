/* eslint-disable @typescript-eslint/no-require-imports -- Native module mocks require primitives inside the factory. */
import React from 'react';
import { Platform } from 'react-native';
import { render, act, fireEvent } from '@testing-library/react-native';
import { GoongMapLibreMap } from '../components/map/goong-maplibre-map.native';
import { getCachedGoongStyle, preloadGoongMapStyle } from '@/utils/goong-style-cache';
jest.mock('expo-router', () => ({ useIsFocused: () => true, useFocusEffect: () => {} }));
let mockGps = {
  position: null as null | {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
  },
  status: 'idle',
  errorMessage: null,
  canAskAgain: true,
  requestLocation: jest.fn(),
};
jest.mock('@/hooks/use-foreground-location.android', () => ({
  useForegroundLocation: () => mockGps,
}));
beforeEach(() => {
  jest.replaceProperty(Platform, 'OS', 'android');
});
afterEach(() => {
  jest.restoreAllMocks();
});
const mockUnproject = jest.fn();
const mockJumpTo = jest.fn();
const mockZoomTo = jest.fn();
const mockGetZoom = jest.fn().mockResolvedValue(14);
const mockFitBounds = jest.fn();
let mockRouteCoordinates: number[][];
let mockProps: {
  androidView?: 'surface' | 'texture';
  mapStyle: unknown;
  onLayout: (e: unknown) => void;
  onRegionWillChange: (e: { nativeEvent: { userInteraction: boolean } }) => void;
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
          getZoom: mockGetZoom,
        }));
        return <View>{p.children}</View>;
      },
    ),
    Camera: R.forwardRef((_p: unknown, ref: React.Ref<unknown>) => {
      R.useImperativeHandle(ref, () => ({
        jumpTo: mockJumpTo,
        zoomTo: mockZoomTo,
        fitBounds: mockFitBounds,
      }));
      return null;
    }),
    GeoJSONSource: ({
      id,
      data,
      children,
    }: {
      id: string;
      data: { geometry: { coordinates: number[][] } };
      children: React.ReactNode;
    }) => {
      if (id === 'route') mockRouteCoordinates = data.geometry.coordinates;
      return <View>{children}</View>;
    },
    Layer: () => null,
    Marker: ({
      children,
      ...props
    }: {
      children: React.ReactNode;
      id: string;
      anchor?: string;
    }) => (
      <View testID={`marker-${props.id}`} {...props}>
        {children}
      </View>
    ),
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
it('refits a stable route after the settled panel changes its padding', async () => {
  const center = { latitude: 10, longitude: 106 };
  const polyline = [center, { latitude: 11, longitude: 107 }];
  const view = await render(
    <GoongMapLibreMap
      center={center}
      polyline={polyline}
      fitPadding={{ top: 24, bottom: 100, left: 24, right: 24 }}
    />,
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  mockFitBounds.mockClear();
  await view.rerender(
    <GoongMapLibreMap
      center={center}
      polyline={polyline}
      fitPadding={{ top: 24, bottom: 700, left: 24, right: 24 }}
    />,
  );
  expect(mockFitBounds).toHaveBeenLastCalledWith(
    expect.anything(),
    expect.objectContaining({
      padding: expect.objectContaining({ bottom: 712 }),
    }),
  );
});
it('fits the optional whole route context and shrinks back to the passenger segment without remounting', async () => {
  mockFitBounds.mockClear();
  const segment = [
    { latitude: 10, longitude: 106 },
    { latitude: 11, longitude: 107 },
  ];
  const context = [
    { latitude: 9, longitude: 105 },
    { latitude: 12, longitude: 108 },
  ];
  const view = await render(
    <GoongMapLibreMap center={segment[0]} polyline={segment} contextPolyline={context} />,
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  expect(mockFitBounds).toHaveBeenLastCalledWith([105, 9, 108, 12], expect.anything());
  await view.rerender(<GoongMapLibreMap center={segment[0]} polyline={segment} />);
  expect(mockFitBounds).toHaveBeenLastCalledWith([106, 10, 107, 11], expect.anything());
});
jest.mock('@/constants/map-tiles', () => ({
  getGoongMaptilesKey: () => 'key',
  getGoongStyleUrl: () => 'style',
}));
jest.mock('@/utils/goong-style-cache', () => ({
  getCachedGoongStyle: jest.fn(() => ({ version: 8, layers: [], sources: {} })),
  preloadGoongMapStyle: jest.fn(),
}));
it('waits for the normalized style on a cold preview map instead of passing a raw URL', async () => {
  const style = { version: 8 as const, layers: [], sources: {} };
  const cache = jest.mocked(getCachedGoongStyle);
  cache.mockReturnValue(null);
  jest.mocked(preloadGoongMapStyle).mockResolvedValueOnce(style);
  try {
    await render(
      <GoongMapLibreMap center={{ latitude: 10.8, longitude: 106.7 }} mapVariant="preview" />,
    );
    expect(mockProps.mapStyle).toEqual(style);
  } finally {
    cache.mockImplementation(() => style);
  }
});
jest.mock('@/utils/map-perf-log', () => ({
  mapPerfStart: jest.fn(),
  mapPerfCancel: jest.fn(),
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

it('shows live position without moving camera until locate is pressed and stops following on user gesture', async () => {
  const position = { latitude: 11, longitude: 107, accuracy: 5, timestamp: 100 };
  mockGps = { ...mockGps, position, requestLocation: jest.fn().mockResolvedValue(position) };
  mockJumpTo.mockClear();
  const view = await render(<GoongMapLibreMap center={{ latitude: 10.8, longitude: 106.7 }} />);
  await act(async () => mockProps.onDidFinishLoadingStyle());
  expect(view.getByLabelText('Vị trí hiện tại của bạn')).toBeTruthy();
  expect(mockJumpTo.mock.calls.some(([value]) => value.center[0] === 107)).toBe(false);
  await act(async () => fireEvent.press(view.getByLabelText('Về vị trí hiện tại của bạn')));
  expect(mockJumpTo).toHaveBeenLastCalledWith(expect.objectContaining({ center: [107, 11] }));
  await act(async () => mockProps.onRegionWillChange({ nativeEvent: { userInteraction: false } }));
  mockGps = { ...mockGps, position: { ...position, longitude: 107.1 } };
  await view.rerender(<GoongMapLibreMap center={{ latitude: 10.8, longitude: 106.7 }} />);
  expect(mockJumpTo).toHaveBeenLastCalledWith(expect.objectContaining({ center: [107.1, 11] }));
  await act(async () => mockProps.onRegionWillChange({ nativeEvent: { userInteraction: true } }));
  mockJumpTo.mockClear();
  mockGps = { ...mockGps, position: { ...position, longitude: 107.2 } };
  await view.rerender(<GoongMapLibreMap center={{ latitude: 10.8, longitude: 106.7 }} />);
  expect(mockJumpTo.mock.calls.some(([value]) => value.center[0] === 107.2)).toBe(false);
  expect(view.getByLabelText('Vị trí hiện tại của bạn')).toBeTruthy();
});
it('does not resolve picker address on automatic follow camera updates', async () => {
  const position = { latitude: 11, longitude: 107, accuracy: 5, timestamp: 100 };
  mockGps = { ...mockGps, position, requestLocation: jest.fn().mockResolvedValue(position) };
  const onIdle = jest.fn();
  const view = await render(
    <GoongMapLibreMap center={position} cameraMode="picker" onCameraIdle={onIdle} />,
  );
  await act(async () =>
    mockProps.onLayout({ nativeEvent: { layout: { width: 400, height: 1000 } } }),
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  await act(async () => fireEvent.press(view.getByLabelText('Về vị trí hiện tại của bạn')));
  onIdle.mockClear();
  await act(async () => mockProps.onRegionDidChange({ nativeEvent: { zoom: 14 } }));
  expect(onIdle).not.toHaveBeenCalled();
});

it('zooms using the current viewport without changing its center and clamps at the map limit', async () => {
  mockGetZoom.mockResolvedValue(14);
  mockZoomTo.mockClear();
  const view = await render(
    <GoongMapLibreMap center={{ latitude: 10.8, longitude: 106.7 }} mapVariant="preview" />,
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  await fireEvent.press(view.getByLabelText('Phóng to bản đồ'));
  expect(mockZoomTo).toHaveBeenLastCalledWith(15, expect.anything());
  await fireEvent.press(view.getByLabelText('Phóng to bản đồ'));
  expect(mockZoomTo).toHaveBeenLastCalledWith(15, expect.anything());
  await fireEvent.press(view.getByLabelText('Thu nhỏ bản đồ'));
  expect(mockZoomTo).toHaveBeenLastCalledWith(14, expect.anything());
});
it('restores the route after panning or GPS following and still displays user location', async () => {
  const position = { latitude: 11, longitude: 107, accuracy: 5, timestamp: 100 };
  mockGps = { ...mockGps, position, requestLocation: jest.fn().mockResolvedValue(position) };
  const changed = jest.fn();
  const view = await render(
    <GoongMapLibreMap
      center={position}
      markers={[
        { latitude: 10.8, longitude: 106.7, color: '#1f5c45' },
        { latitude: 10.9, longitude: 106.8, color: '#ef4444' },
      ]}
      onFollowingUserChange={changed}
      fitPadding={{ top: 80, bottom: 500, left: 24, right: 24 }}
    />,
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  await fireEvent.press(view.getByLabelText('Về vị trí hiện tại của bạn'));
  mockFitBounds.mockClear();
  await fireEvent.press(view.getByLabelText('Xem toàn bộ lộ trình'));
  expect(changed).toHaveBeenLastCalledWith(false);
  expect(mockFitBounds).toHaveBeenLastCalledWith(
    [106.7, 10.8, 106.8, 10.9],
    expect.objectContaining({ padding: expect.objectContaining({ top: 92, bottom: 512 }) }),
  );
  expect(view.getByLabelText('Vị trí hiện tại của bạn')).toBeTruthy();
});
it('does not offer route reset while selecting an address in the picker', async () => {
  const view = await render(
    <GoongMapLibreMap center={{ latitude: 10.8, longitude: 106.7 }} cameraMode="picker" />,
  );
  expect(view.queryByLabelText('Xem toàn bộ lộ trình')).toBeNull();
});

it('clamps zoom out at zero and ignores controls before map is ready', async () => {
  mockGetZoom.mockResolvedValue(0);
  mockZoomTo.mockClear();
  const view = await render(<GoongMapLibreMap center={{ latitude: 10.8, longitude: 106.7 }} />);
  await fireEvent.press(view.getByLabelText('Thu nhỏ bản đồ'));
  expect(mockZoomTo).not.toHaveBeenCalled();
  await act(async () => mockProps.onDidFinishLoadingStyle());
  await fireEvent.press(view.getByLabelText('Thu nhỏ bản đồ'));
  expect(mockZoomTo).toHaveBeenLastCalledWith(0, expect.anything());
});
it('keeps chosen zoom on the next live GPS update while following user', async () => {
  const position = { latitude: 11, longitude: 107, accuracy: 5, timestamp: 100 };
  mockGps = { ...mockGps, position, requestLocation: jest.fn().mockResolvedValue(position) };
  mockGetZoom.mockResolvedValue(16);
  mockZoomTo.mockClear();
  const view = await render(<GoongMapLibreMap center={position} />);
  await act(async () => mockProps.onDidFinishLoadingStyle());
  await fireEvent.press(view.getByLabelText('Về vị trí hiện tại của bạn'));
  await fireEvent.press(view.getByLabelText('Thu nhỏ bản đồ'));
  expect(mockZoomTo).toHaveBeenLastCalledWith(15, expect.anything());
  mockGps = { ...mockGps, position: { ...position, longitude: 107.1 } };
  await view.rerender(<GoongMapLibreMap center={{ ...position }} />);
  expect(mockJumpTo).toHaveBeenLastCalledWith(
    expect.objectContaining({ zoom: 15, center: [107.1, 11] }),
  );
});

it('does not apply an old queued zoom after the user restores the route', async () => {
  let resolveZoom!: (zoom: number) => void;
  mockGetZoom.mockImplementationOnce(
    () =>
      new Promise<number>((resolve) => {
        resolveZoom = resolve;
      }),
  );
  mockZoomTo.mockClear();
  const view = await render(
    <GoongMapLibreMap
      center={{ latitude: 10.8, longitude: 106.7 }}
      markers={[
        { latitude: 10.8, longitude: 106.7, color: '#1f5c45' },
        { latitude: 10.9, longitude: 106.8, color: '#ef4444' },
      ]}
    />,
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  await fireEvent.press(view.getByLabelText('Phóng to bản đồ'));
  await fireEvent.press(view.getByLabelText('Xem toàn bộ lộ trình'));
  await act(async () => {
    resolveZoom(14);
    await Promise.resolve();
  });
  expect(mockZoomTo).not.toHaveBeenCalled();
});

it('anchors endpoint pin tips to coordinates while keeping generic markers centered', async () => {
  const view = await render(
    <GoongMapLibreMap
      center={{ latitude: 10.8, longitude: 106.7 }}
      markers={[
        { role: 'origin', latitude: 10.8, longitude: 106.7, color: '#1f5c45' },
        { role: 'destination', latitude: 10.9, longitude: 106.8, color: '#d97706' },
        { latitude: 10.85, longitude: 106.75, color: '#0000ff' },
      ]}
    />,
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  expect(view.getByTestId('marker-origin').props.anchor).toBe('bottom');
  expect(view.getByTestId('marker-destination').props.anchor).toBe('bottom');
  expect(view.getByTestId('marker-marker-2').props.anchor).toBe('center');
});

it('preserves every saved route vertex instead of cutting corners between sampled points', async () => {
  const points = Array.from({ length: 321 }, (_, i) => ({
    latitude: 10 + i * 0.0001,
    longitude: 106 + (i % 2) * 0.001,
  }));
  await render(<GoongMapLibreMap center={points[0]} polyline={points} locationEnabled={false} />);
  await act(async () => mockProps.onDidFinishLoadingStyle());
  expect(mockRouteCoordinates).toEqual(points.map((p) => [p.longitude, p.latitude]));
});

it('offers zoom controls with external GPS and pauses external camera following on zoom', async () => {
  const changed = jest.fn();
  const center = { latitude: 10.8, longitude: 106.7 };
  const screen = await render(
    <GoongMapLibreMap
      center={center}
      locationEnabled={false}
      cameraMode="picker"
      cameraRequest={{ id: 1, center, zoom: 16 }}
      onFollowingUserChange={changed}
    />,
  );
  await act(async () => mockProps.onDidFinishLoadingStyle());
  expect(screen.getByLabelText('Thu nhỏ bản đồ')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Phóng to bản đồ'));
  expect(changed).toHaveBeenCalledWith(false);
});
