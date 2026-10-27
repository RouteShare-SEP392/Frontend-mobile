import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AppState } from 'react-native';
import { usePublishEligibility } from '@/hooks/use-publish-eligibility';

jest.mock('expo-router', () => ({
  useFocusEffect: (callback: () => () => void) =>
    jest.requireActual('react').useEffect(callback, [callback]),
}));
beforeEach(() => {
  jest.spyOn(AppState, 'addEventListener').mockClear().mockReturnValue({ remove: jest.fn() });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('coalesces repeated checks while a request is in flight', async () => {
  let finish!: () => void;
  const refetch = jest.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const { result } = await renderHook(() => usePublishEligibility(refetch));
  await act(async () => {
    void result.current.refresh();
    void result.current.refresh();
  });
  expect(refetch).toHaveBeenCalledTimes(1);
  expect(result.current.status).toBe('checking');
  await act(async () => finish());
  expect(result.current.status).toBe('ready');
});

it('bounds foreground and manual retries to one check per thirty seconds', async () => {
  jest.useFakeTimers();
  const refetch = jest.fn().mockRejectedValue(new Error('network'));
  const { result, unmount } = await renderHook(() => usePublishEligibility(refetch));
  await act(async () => {});
  expect(result.current.status).toBe('error');
  expect(result.current.retrySeconds).toBe(30);
  const handler = (AppState.addEventListener as jest.Mock).mock.calls[0][1];
  await act(async () => {
    handler('active');
    await result.current.refresh();
  });
  expect(refetch).toHaveBeenCalledTimes(1);
  await act(async () => jest.advanceTimersByTime(30000));
  expect(result.current.retrySeconds).toBe(0);
  refetch.mockResolvedValueOnce(undefined);
  await act(async () => result.current.refresh());
  expect(result.current.status).toBe('ready');
  expect(refetch).toHaveBeenCalledTimes(2);
  await unmount();
});

it('checks expiry despite cooldown and keeps access blocked if that check fails', async () => {
  jest.useFakeTimers();
  const refetch = jest
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValue(new Error('network'));
  const deadline = new Date(Date.now() + 1000).toISOString();
  const { result, unmount } = await renderHook(() => usePublishEligibility(refetch, deadline));
  await act(async () => {});
  expect(result.current.suspended).toBe(true);
  await act(async () => jest.advanceTimersByTime(1100));
  expect(refetch).toHaveBeenCalledTimes(2);
  expect(result.current.status).toBe('error');
  expect(result.current.suspended).toBe(true);
  await unmount();
});

it('defers expiry checks in background until the app returns to foreground', async () => {
  jest.useFakeTimers();
  const refetch = jest.fn().mockResolvedValue(undefined);
  const deadline = new Date(Date.now() + 1000).toISOString();
  const { unmount } = await renderHook(() => usePublishEligibility(refetch, deadline));
  await act(async () => {});
  const handler = (AppState.addEventListener as jest.Mock).mock.calls[0][1];
  await act(async () => {
    handler('background');
    jest.advanceTimersByTime(1100);
  });
  expect(refetch).toHaveBeenCalledTimes(1);
  await act(async () => handler('active'));
  expect(refetch).toHaveBeenCalledTimes(2);
  await unmount();
});

it.each([null, undefined, new Date(Date.now() - 1000).toISOString()])(
  'allows cleared/expired suspension after server verification (%s)',
  async (deadline) => {
    const refetch = jest.fn().mockResolvedValue(undefined);
    const { result } = await renderHook(() => usePublishEligibility(refetch, deadline));
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.suspended).toBe(false);
  },
);
