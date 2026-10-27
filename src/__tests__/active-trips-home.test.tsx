import { act, renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';
import { useActiveTripsHome } from '@/hooks/use-active-trips-home';

let mockFocused = true;
let mockTrips: { viewerId: string; tripId: string }[] = [];
let mockListener: (state: string) => void;
const mockRefetch = jest.fn(async () => ({}));
const mockQuery = jest.fn();
jest.mock('expo-router', () => ({ useIsFocused: () => mockFocused }));
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: 'u' } }) }));
jest.mock('@apollo/client/react', () => ({
  useQuery: (...args: unknown[]) => {
    mockQuery(...args);
    return { data: { myActiveTrips: mockTrips }, refetch: mockRefetch };
  },
}));
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockFocused = true;
  mockTrips = [];
  Object.defineProperty(AppState, 'currentState', { value: 'active', configurable: true });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    mockListener = listener as (state: string) => void;
    return { remove: jest.fn() };
  });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('has no periodic requests for empty or another account active trips', async () => {
  const r = await renderHook(() => useActiveTripsHome());
  await act(async () => jest.advanceTimersByTime(60_000));
  expect(mockRefetch).not.toHaveBeenCalled();
  mockTrips = [{ viewerId: 'other', tripId: 't' }];
  await r.rerender({});
  await act(async () => jest.advanceTimersByTime(60_000));
  expect(mockRefetch).not.toHaveBeenCalled();
  await r.unmount();
});
it('polls only with active trips and stops immediately when the last booking disappears', async () => {
  mockTrips = [{ viewerId: 'u', tripId: 't' }];
  const r = await renderHook(() => useActiveTripsHome());
  await act(async () => jest.advanceTimersByTime(15_000));
  expect(mockRefetch).toHaveBeenCalledTimes(1);
  mockTrips = [];
  await r.rerender({});
  await act(async () => jest.advanceTimersByTime(60_000));
  expect(mockRefetch).toHaveBeenCalledTimes(1);
  await r.unmount();
});
it('skips queries and timers in background or offscreen, re-enabling queries on return', async () => {
  mockTrips = [{ viewerId: 'u', tripId: 't' }];
  const r = await renderHook(() => useActiveTripsHome());
  await act(async () => mockListener('background'));
  expect(mockQuery.mock.lastCall[1].skip).toBe(true);
  await act(async () => jest.advanceTimersByTime(30_000));
  expect(mockRefetch).not.toHaveBeenCalled();
  await act(async () => mockListener('active'));
  expect(mockQuery.mock.lastCall[1].skip).toBe(false);
  mockFocused = false;
  await r.rerender({});
  expect(mockQuery.mock.lastCall[1].skip).toBe(true);
  await act(async () => jest.advanceTimersByTime(30_000));
  expect(mockRefetch).not.toHaveBeenCalled();
  await r.unmount();
});
