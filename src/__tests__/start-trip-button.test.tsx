import React from 'react';
import { Alert, AppState } from 'react-native';
import { render, fireEvent, act } from '@testing-library/react-native';
import { StartTripButton } from '@/components/active-trip/start-trip-button';
const mockStart = jest.fn(async () => ({ data: { startTrip: { id: 'trip' } } }));
const mockPush = jest.fn();
const originalAppState = Object.getOwnPropertyDescriptor(AppState, 'currentState');
jest.mock('@apollo/client/react', () => ({ useMutation: () => [mockStart, { loading: false }] }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useIsFocused: () => true,
}));
beforeEach(() => {
  jest.clearAllMocks();
  Object.defineProperty(AppState, 'currentState', {
    configurable: true,
    writable: true,
    value: 'active',
  });
  jest.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-10-23T03:00:00Z'));
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
  if (originalAppState) Object.defineProperty(AppState, 'currentState', originalAppState);
});
it('requires confirmation, starts once and opens the active trip', async () => {
  const ui = await render(
    <StartTripButton tripId="trip" status="PUBLISHED" departureTime="2026-10-23T03:00:00Z" />,
  );
  await fireEvent.press(ui.getByRole('button'));
  expect(mockStart).not.toHaveBeenCalled();
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2]!;
  await act(async () => {
    await Promise.all([buttons[1].onPress!(), buttons[1].onPress!()]);
  });
  expect(mockStart).toHaveBeenCalledWith({ variables: { tripId: 'trip' } });
  expect(mockStart).toHaveBeenCalledTimes(1);
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/active-trip', params: { tripId: 'trip' } });
  await ui.unmount();
});
it('does not permit a start at the departure plus 15 minute boundary', async () => {
  const ui = await render(
    <StartTripButton tripId="trip" status="PUBLISHED" departureTime="2026-10-23T02:45:00Z" />,
  );
  await fireEvent.press(ui.getByRole('button'));
  expect(Alert.alert).not.toHaveBeenCalled();
  expect(mockStart).not.toHaveBeenCalled();
  expect(ui.getByText('Đã quá hạn bắt đầu')).toBeTruthy();
  await ui.unmount();
});
it('shows the Vietnam opening time before the inclusive minus-15-minute boundary', async () => {
  const ui = await render(
    <StartTripButton tripId="trip" status="PUBLISHED" departureTime="2026-10-23T03:30:00Z" />,
  );
  expect(ui.getByText('Có thể bắt đầu lúc 10:15')).toBeTruthy();
  await fireEvent.press(ui.getByRole('button'));
  expect(mockStart).not.toHaveBeenCalled();
});
it('rechecks the deadline when an old confirmation dialog is accepted', async () => {
  const ui = await render(
    <StartTripButton tripId="trip" status="PUBLISHED" departureTime="2026-10-23T03:00:00Z" />,
  );
  await fireEvent.press(ui.getByRole('button'));
  jest.mocked(Date.now).mockReturnValue(Date.parse('2026-10-23T03:15:00Z'));
  await act(async () => {
    await jest.mocked(Alert.alert).mock.calls[0][2]![1].onPress!();
  });
  expect(mockStart).not.toHaveBeenCalled();
  expect(mockPush).not.toHaveBeenCalled();
});
it('refreshes an overdue published state with bounded retries and stops after terminal state', async () => {
  jest.mocked(Date.now).mockRestore();
  jest.useFakeTimers({ now: Date.parse('2026-10-23T03:15:00Z'), advanceTimers: true });
  const refresh = jest.fn(async () => undefined);
  const ui = await render(
    <StartTripButton
      tripId="trip"
      status="PUBLISHED"
      departureTime="2026-10-23T03:00:00Z"
      onRefresh={refresh}
    />,
  );
  expect(refresh).toHaveBeenCalledTimes(1);
  await act(async () => {
    await jest.advanceTimersByTimeAsync(10_000);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
  for (let i = 0; i < 10; i++)
    await act(async () => {
      await jest.advanceTimersByTimeAsync(30_000);
    });
  expect(refresh).toHaveBeenCalledTimes(4);
  await ui.rerender(
    <StartTripButton
      tripId="trip"
      status="EXPIRED"
      departureTime="2026-10-23T03:00:00Z"
      onRefresh={refresh}
    />,
  );
  expect(ui.queryByText('Đã quá hạn bắt đầu')).toBeNull();
  expect(ui.queryByRole('button')).toBeNull();
  await act(async () => {
    await jest.advanceTimersByTimeAsync(60_000);
  });
  expect(refresh).toHaveBeenCalledTimes(4);
});

it('pauses overdue synchronization in the background and coalesces refresh on resume', async () => {
  jest.mocked(Date.now).mockRestore();
  jest.useFakeTimers({ now: Date.parse('2026-10-23T03:00:00Z'), advanceTimers: true });
  const listener = jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: jest.fn() });
  const refresh = jest.fn(async () => undefined);
  await render(
    <StartTripButton
      tripId="trip"
      status="PUBLISHED"
      departureTime="2026-10-23T03:30:00Z"
      onRefresh={refresh}
    />,
  );
  const change = listener.mock.calls[0][1];
  await act(async () => {
    change('background');
  });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(46 * 60_000);
  });
  expect(refresh).not.toHaveBeenCalled();
  await act(async () => {
    change('active');
  });
  expect(refresh).toHaveBeenCalledTimes(1);
});
