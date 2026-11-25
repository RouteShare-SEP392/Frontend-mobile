import { act, renderHook } from '@testing-library/react-native';
import { useTabRevisitRefresh } from '@/hooks/use-tab-revisit-refresh';

let mockFocus: () => void | (() => void);
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: typeof mockFocus) => {
    mockFocus = effect;
  },
}));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('skips the initial query, defers revisits, and cancels a revisit on blur', async () => {
  const refresh = jest.fn();
  await renderHook(() => useTabRevisitRefresh(refresh));
  mockFocus();
  await act(async () => {
    jest.advanceTimersByTime(80);
  });
  expect(refresh).not.toHaveBeenCalled();

  const blur = mockFocus();
  expect(refresh).not.toHaveBeenCalled();
  blur?.();
  await act(async () => {
    jest.advanceTimersByTime(80);
  });
  expect(refresh).not.toHaveBeenCalled();

  const leave = mockFocus();
  expect(refresh).not.toHaveBeenCalled();
  await act(async () => {
    jest.advanceTimersByTime(80);
  });
  expect(refresh).toHaveBeenCalledTimes(1);
  leave?.();
});

it('uses the latest committed callback and skips the first focus of a new account', async () => {
  const oldRefresh = jest.fn();
  const latestRefresh = jest.fn();
  const nextAccountRefresh = jest.fn();
  const hook = await renderHook<void, { refresh: () => void; scope: string }>(
    ({ refresh, scope }) => useTabRevisitRefresh(refresh, scope),
    { initialProps: { refresh: oldRefresh, scope: 'A' } },
  );
  mockFocus();
  const leave = mockFocus();
  await hook.rerender({ refresh: latestRefresh, scope: 'A' });
  await act(async () => {
    jest.advanceTimersByTime(80);
  });
  expect(oldRefresh).not.toHaveBeenCalled();
  expect(latestRefresh).toHaveBeenCalledTimes(1);
  leave?.();

  const leaveOldScope = mockFocus();
  await hook.rerender({ refresh: nextAccountRefresh, scope: 'B' });
  leaveOldScope?.();
  mockFocus();
  await act(async () => {
    jest.advanceTimersByTime(80);
  });
  expect(latestRefresh).toHaveBeenCalledTimes(1);
  expect(nextAccountRefresh).not.toHaveBeenCalled();
});
