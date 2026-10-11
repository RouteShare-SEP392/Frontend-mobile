/* eslint-disable @typescript-eslint/no-require-imports -- Native module mocks load primitives inside the mock factory. */
import React from 'react';
import { Text } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { MapSheetLayout, type MapSheetFrame } from '../components/map/map-sheet-layout';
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
        },
        ref: React.Ref<unknown>,
      ) => {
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
  expect(screen.getByText('Tiêu đề nổi')).toBeTruthy();
  await fireEvent(screen.getByLabelText('Kéo bảng thông tin bản đồ'), 'accessibilityAction', {
    nativeEvent: { actionName: 'increment' },
  });
  expect(screen.queryByText('Tiêu đề nổi')).toBeNull();
  expect(frames.at(-1)?.padding.top).toBeLessThanOrEqual(24);
});
it('exposes a localized handle and lets accessibility users change panel stops', async () => {
  const screen = await render(<MapSheetLayout renderMap={() => null}>{null}</MapSheetLayout>);
  const handle = screen.getByLabelText('Kéo bảng thông tin bản đồ');
  expect(handle.props.accessibilityValue.text).toContain('50%');
  await fireEvent(handle, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
  expect(
    screen.getByLabelText('Kéo bảng thông tin bản đồ').props.accessibilityValue.text,
  ).toContain('90%');
});
