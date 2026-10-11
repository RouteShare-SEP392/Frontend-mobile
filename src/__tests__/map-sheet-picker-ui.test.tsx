/* eslint-disable @typescript-eslint/no-require-imports -- Native module mocks must load primitives inside the mock factory. */
import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { MapPickerModal } from '../components/map/map-picker-modal.shared';
const mockReverse = jest.fn();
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
    GoongInteractiveMap: (p: { onCameraIdle: (s: unknown) => void }) => (
      <Pressable
        onPress={() => p.onCameraIdle({ center: { latitude: 10.9, longitude: 106.8 }, zoom: 15 })}
      >
        <Text>Di chuyển bản đồ</Text>
      </Pressable>
    ),
  };
});
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));
const a = { label: 'Điểm A', latitude: 10.8, longitude: 106.7 };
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
  await fireEvent.press(screen.getByText('Di chuyển bản đồ'));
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
