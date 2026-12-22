/* eslint-disable @typescript-eslint/no-require-imports -- Native module mocks must load primitives inside the mock factory. */
import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { MapPickerModal } from '../components/map/map-picker-modal.shared';
import { MapSheetLayout, type MapSheetFrame } from '../components/map/map-sheet-layout';
jest.setTimeout(20000);
afterEach(() => jest.useRealTimers());
const mockReverse = jest.fn();

jest.mock('react-native-reanimated', () => ({
  useSharedValue: (initial: unknown) =>
    jest.requireActual('react').useRef({ value: initial }).current,
}));
jest.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: require('react-native').View,
}));
jest.mock('@apollo/client/react', () => ({ useLazyQuery: () => [mockReverse] }));
jest.mock('@/constants/map-tiles', () => ({ getGoongMaptilesKey: () => 'test-key' }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0 }),
}));
jest.mock('@gorhom/bottom-sheet', () => {
  const R = require('react');
  const { View, Pressable, Text } = require('react-native');
  return {
    __esModule: true,
    default: R.forwardRef(
      (
        p: { children: React.ReactNode; onChange: (index: number, position: number) => void },
        _ref: unknown,
      ) => (
        <View>
          {p.children}
          <Pressable onPress={() => p.onChange(0, 600)}>
            <Text>Thu gọn panel</Text>
          </Pressable>
        </View>
      ),
    ),
    BottomSheetScrollView: View,
  };
});
jest.mock('@/components/map/goong-interactive-map', () => {
  const { Pressable, Text } = require('react-native');
  return {
    GoongInteractiveMap: (p: {
      onCameraIdle?: (s: unknown) => void;
      onMapPress: (lat: number, lng: number) => void;
    }) => (
      <Pressable onPress={() => p.onMapPress(10.9, 106.8)}>
        <Text>Chạm bản đồ</Text>
      </Pressable>
    ),
  };
});
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));
const a = { label: 'Điểm A', latitude: 10.8, longitude: 106.7 };
it('keeps the initial route camera frame when the results panel changes height', async () => {
  const renderMap = jest.fn((_frame: MapSheetFrame) => null);
  const screen = await render(
    <MapSheetLayout fitToInitialIndex renderMap={renderMap}>
      {null}
    </MapSheetLayout>,
  );
  await fireEvent(screen.getByTestId('map-sheet-layout'), 'layout', {
    nativeEvent: { layout: { width: 390, height: 720 } },
  });
  const initialFrame = renderMap.mock.lastCall?.[0];
  expect(initialFrame).toMatchObject({ padding: { bottom: 360 } });
  await fireEvent.press(screen.getByText('Thu gọn panel'));
  expect(renderMap.mock.lastCall?.[0]).toBe(initialFrame);
});
it('keeps map edits local until the user confirms the new pin', async () => {
  // Async native rendering must keep progressing while debounce uses the fake clock.
  jest.useFakeTimers({ advanceTimers: true });
  mockReverse.mockResolvedValue({ data: { reverseGeocode: { label: 'Điểm B' } } });
  const onConfirm = jest.fn(),
    onClose = jest.fn();
  const screen = await render(
    <MapPickerModal
      visible
      title="Chọn điểm đón"
      initialLocation={a}
      onClose={onClose}
      onConfirm={onConfirm}
    />,
  );
  await fireEvent(screen.getByTestId('map-sheet-layout'), 'layout', {
    nativeEvent: { layout: { width: 390, height: 720 } },
  });
  expect(screen.queryByText('Xác nhận điểm đón')).toBeNull();
  await fireEvent.press(screen.getByText('Chạm bản đồ'));
  await act(async () => jest.advanceTimersByTime(350));
  expect(screen.getByText('Điểm B')).toBeTruthy();
  expect(onConfirm).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Xác nhận điểm đón'));
  expect(onConfirm).toHaveBeenCalledWith({ label: 'Điểm B', latitude: 10.9, longitude: 106.8 });
  jest.useRealTimers();
});
it('cancels without sending the pin to the caller', async () => {
  const onConfirm = jest.fn(),
    onClose = jest.fn();
  const screen = await render(
    <MapPickerModal
      visible
      title="Chọn điểm đón"
      initialLocation={a}
      onClose={onClose}
      onConfirm={onConfirm}
    />,
  );
  await fireEvent.press(screen.getByLabelText('Đóng bản đồ'));
  expect(onClose).toHaveBeenCalled();
  expect(onConfirm).not.toHaveBeenCalled();
});

it.each([1000, 0])('applies the waypoint distance policy at %i meters', async (limit) => {
  jest.useFakeTimers({ advanceTimers: true });
  mockReverse.mockResolvedValue({ data: { reverseGeocode: { label: 'Ngoài tuyến' } } });
  const routeContext = {
    baselineRouteId: 'id',
    maxWaypointDistanceMeters: limit,
    allowedAreaGeoJson:
      limit === 0
        ? ''
        : JSON.stringify({
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [106.6, 10.79],
                  [106.9, 10.79],
                  [106.9, 10.81],
                  [106.6, 10.81],
                  [106.6, 10.79],
                ],
              ],
            },
          }),
    points: [a, { latitude: 10.8, longitude: 106.8 }],
    markers: [],
  };
  const screen = await render(
    <MapPickerModal
      visible
      title="Chọn điểm dừng"
      initialLocation={a}
      routeContext={routeContext}
      onClose={() => {}}
      onConfirm={jest.fn()}
    />,
  );
  await fireEvent(screen.getByTestId('map-sheet-layout'), 'layout', {
    nativeEvent: { layout: { width: 390, height: 720 } },
  });
  await fireEvent.press(screen.getByText('Chạm bản đồ'));
  await act(async () => {
    await jest.advanceTimersByTimeAsync(500);
  });
  const confirm = screen.getByRole('button', { name: 'Xác nhận điểm dừng' });
  if (limit === 0) {
    expect(screen.queryByText('Ngoài vùng cho phép')).toBeNull();
    expect(confirm).toBeEnabled();
  } else {
    expect(screen.getByText(/Ngoài vùng cho phép/)).toBeTruthy();
    expect(confirm).toBeDisabled();
  }
  jest.useRealTimers();
});
