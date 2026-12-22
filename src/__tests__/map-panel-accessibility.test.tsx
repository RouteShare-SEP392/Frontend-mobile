/* eslint-disable @typescript-eslint/no-require-imports -- Native module mocks load primitives inside the mock factory. */
import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { MapSheetLayout, type MapSheetFrame } from '../components/map/map-sheet-layout';
let mockContainerLayout: { value: { height: number } };

jest.mock('react-native-reanimated', () => ({
  useSharedValue: (initial: unknown) =>
    jest.requireActual('react').useRef({ value: initial }).current,
}));
jest.mock('@gorhom/bottom-sheet', () => {
  const R = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: R.forwardRef(
      (
        p: {
          children: React.ReactNode;
          handleComponent?: (p: object) => React.ReactNode;
          onChange: (index: number, position: number) => void;
          containerLayoutState: { value: { height: number } };
        },
        ref: React.Ref<unknown>,
      ) => {
        mockContainerLayout = p.containerLayoutState;
        R.useImperativeHandle(ref, () => ({
          snapToIndex: (index: number) => p.onChange(index, [600, 350, 70][index]),
        }));
        return (
          <View>
            {p.handleComponent?.({})}
            {p.children}
          </View>
        );
      },
    ),
  };
});
it('uses measured container height and ignores transient zero layouts without hiding the panel', async () => {
  const screen = await render(
    <MapSheetLayout renderMap={() => null}>
      <Text>Xác nhận điểm dừng</Text>
    </MapSheetLayout>,
  );
  expect(screen.queryByText('Xác nhận điểm dừng')).toBeNull();
  const root = screen.getByTestId('map-sheet-layout');
  await fireEvent(root, 'layout', { nativeEvent: { layout: { width: 0, height: 0 } } });
  expect(screen.queryByText('Xác nhận điểm dừng')).toBeNull();
  await fireEvent(root, 'layout', { nativeEvent: { layout: { width: 360, height: 720 } } });
  expect(mockContainerLayout.value.height).toBe(720);
  await fireEvent(root, 'layout', { nativeEvent: { layout: { width: 0, height: 0 } } });
  expect(mockContainerLayout.value.height).toBe(720);
  expect(screen.getByText('Xác nhận điểm dừng')).toBeTruthy();
});
it('keeps the expanded map strip clear of the floating header', async () => {
  const frames: MapSheetFrame[] = [];
  const renderMap = (frame: MapSheetFrame) => {
    frames.push(frame);
    return null;
  };
  const screen = await render(
    <MapSheetLayout renderMap={renderMap} overlay={<Text>Tiêu đề nổi</Text>}>
      {null}
    </MapSheetLayout>,
  );
  await fireEvent(screen.getByTestId('map-sheet-layout'), 'layout', {
    nativeEvent: { layout: { width: 390, height: 720 } },
  });
  expect(screen.getByText('Tiêu đề nổi')).toBeTruthy();
  await fireEvent(screen.getByLabelText('Kéo bảng thông tin bản đồ'), 'accessibilityAction', {
    nativeEvent: { actionName: 'increment' },
  });
  expect(screen.queryByText('Tiêu đề nổi')).toBeNull();
  expect(frames.at(-1)?.padding.top).toBeLessThanOrEqual(24);
});
it('exposes a localized handle and lets accessibility users change panel stops', async () => {
  const screen = await render(<MapSheetLayout renderMap={() => null}>{null}</MapSheetLayout>);
  await fireEvent(screen.getByTestId('map-sheet-layout'), 'layout', {
    nativeEvent: { layout: { width: 390, height: 720 } },
  });
  const handle = screen.getByLabelText('Kéo bảng thông tin bản đồ');
  expect(handle.props.accessibilityValue.text).toContain('50%');
  await fireEvent(handle, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
  expect(
    screen.getByLabelText('Kéo bảng thông tin bản đồ').props.accessibilityValue.text,
  ).toContain('90%');
});
it('keeps the native driver panel visible across map updates and expands with its handle', async () => {
  const renderPanel = (label: string) => (
    <MapSheetLayout
      nativePanel
      initialIndex={0}
      ratios={[0.34, 0.65, 0.9]}
      renderMap={() => <Text>{label}</Text>}
    >
      <Text>Bắt đầu dừng</Text>
    </MapSheetLayout>
  );
  const screen = await render(renderPanel('Map đang tải'));
  await fireEvent(screen.getByTestId('map-sheet-layout'), 'layout', {
    nativeEvent: { layout: { width: 390, height: 900 } },
  });
  expect(StyleSheet.flatten(screen.getByTestId('native-map-panel').props.style).top).toBeCloseTo(
    594,
  );
  await screen.rerender(renderPanel('Map đã tải xong'));
  expect(screen.getByText('Bắt đầu dừng')).toBeTruthy();
  expect(StyleSheet.flatten(screen.getByTestId('native-map-panel').props.style).top).toBeCloseTo(
    594,
  );
  await fireEvent(screen.getByLabelText('Kéo bảng thông tin bản đồ'), 'accessibilityAction', {
    nativeEvent: { actionName: 'increment' },
  });
  expect(StyleSheet.flatten(screen.getByTestId('native-map-panel').props.style).top).toBeCloseTo(
    315,
  );
});
it('uses driver-specific snap ratios for the handle and map padding without changing defaults', async () => {
  let frame: MapSheetFrame | undefined;
  const screen = await render(
    <MapSheetLayout
      initialIndex={0}
      ratios={[0.34, 0.65, 0.9]}
      renderMap={(value) => {
        frame = value;
        return null;
      }}
    >
      {null}
    </MapSheetLayout>,
  );
  await fireEvent(screen.getByTestId('map-sheet-layout'), 'layout', {
    nativeEvent: { layout: { width: 390, height: 900 } },
  });
  expect(
    screen.getByLabelText('Kéo bảng thông tin bản đồ').props.accessibilityValue.text,
  ).toContain('34%');
  expect(frame?.padding.bottom).toBeGreaterThanOrEqual(306);
  expect(frame?.padding.bottom).toBeLessThan(400);
});
