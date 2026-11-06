import React from 'react';
import { Platform } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { DriverTripMenu } from '@/components/active-trip/driver-trip-menu';
const mockMutate = jest.fn(),
  mockPush = jest.fn();
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => ({ mutate: mockMutate, query: jest.fn() }),
}));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, replace: jest.fn() }) }));
const originalPlatform = Platform.OS;
beforeEach(() => {
  jest.clearAllMocks();
  Object.defineProperty(Platform, 'OS', { configurable: true, value: 'android' });
});
afterEach(() => {
  Object.defineProperty(Platform, 'OS', { configurable: true, value: originalPlatform });
});
it('keeps destructive actions behind the menu and requires breakdown confirmation', async () => {
  const ui = await render(
    <DriverTripMenu tripId="t" canCancel canReportBreakdown onChanged={async () => {}} />,
  );
  expect(ui.queryByText('Báo xe hỏng')).toBeNull();
  await fireEvent.press(ui.getByLabelText('Tùy chọn chuyến đi'));
  await fireEvent.press(ui.getByText('Báo xe hỏng'));
  expect(ui.getByText('Kết thúc do xe hỏng?')).toBeTruthy();
  expect(mockMutate).not.toHaveBeenCalled();
  expect(mockPush).not.toHaveBeenCalled();
});
it('hides unavailable cancellation and all controls when neither operation is eligible', async () => {
  const ui = await render(
    <DriverTripMenu tripId="t" canCancel={false} canReportBreakdown onChanged={async () => {}} />,
  );
  await fireEvent.press(ui.getByLabelText('Tùy chọn chuyến đi'));
  expect(ui.queryByText('Hủy chuyến')).toBeNull();
  await ui.rerender(
    <DriverTripMenu
      tripId="t"
      canCancel={false}
      canReportBreakdown={false}
      onChanged={async () => {}}
    />,
  );
  expect(ui.queryByLabelText('Tùy chọn chuyến đi')).toBeNull();
});
