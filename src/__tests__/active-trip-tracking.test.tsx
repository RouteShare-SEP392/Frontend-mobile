import { renderHook, waitFor, act } from '@testing-library/react-native';
import { AppState } from 'react-native';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { useActiveTrip } from '@/hooks/use-active-trip';
let mockFocused = true;
let mockListener: (s: string) => void;
const mockRemove = jest.fn();
const mockRefetch = jest.fn(async () => ({}));
const mockPublish = jest.fn(async () => ({}));
const mockWatch = jest.fn(async (..._args: unknown[]) => ({ remove: mockRemove }));
let mockError: Error | undefined;
const mockData = {
  activeTrip: {
    viewerId: 'u',
    role: 'DRIVER',
    tripId: 't',
    status: 'IN_PROGRESS',
    uploadSeconds: 5,
    stationarySeconds: 15,
    viewerPollSeconds: 5,
  },
};
jest.mock('expo-router', () => ({ useIsFocused: () => mockFocused }));
jest.mock('@/context/auth.context', () => ({ useAuth: () => ({ user: { id: 'u' } }) }));
jest.mock('expo-location', () => ({
  Accuracy: { High: 1 },
  getForegroundPermissionsAsync: async () => ({ granted: true }),
  hasServicesEnabledAsync: async () => true,
  watchPositionAsync: (...args: unknown[]) => mockWatch(...args),
}));
jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({ data: mockData, error: mockError, refetch: mockRefetch }),
  useMutation: () => [mockPublish],
}));
beforeEach(() => {
  jest.clearAllMocks();
  mockRefetch.mockResolvedValue({});
  mockFocused = true;
  mockError = undefined;
  mockData.activeTrip.role = 'DRIVER';
  Object.defineProperty(AppState, 'currentState', { value: 'active', configurable: true });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    mockListener = listener as (s: string) => void;
    return { remove: jest.fn() };
  });
});
afterEach(() => jest.restoreAllMocks());
it('stops the GPS watcher in background and resumes on foreground', async () => {
  const result = await renderHook(() => useActiveTrip('t'));
  await waitFor(() => expect(mockWatch).toHaveBeenCalledTimes(1));
  await act(async () => mockListener('background'));
  expect(mockRemove).toHaveBeenCalledTimes(1);
  await act(async () => mockListener('active'));
  await waitFor(() => expect(mockWatch).toHaveBeenCalledTimes(2));
  await result.unmount();
  expect(mockRemove).toHaveBeenCalledTimes(2);
});
it('does not retain active server data from a different signed-in viewer', async () => {
  mockData.activeTrip.viewerId = 'other';
  const r = await renderHook(() => useActiveTrip('t'));
  expect(r.result.current.view).toBeUndefined();
  expect(mockWatch).not.toHaveBeenCalled();
  await r.unmount();
  mockData.activeTrip.viewerId = 'u';
});

it('stops polling and GPS when the passenger view loses authorization after alighting', async () => {
  mockData.activeTrip.role = 'PASSENGER';
  jest.useFakeTimers();
  try {
    const r = await renderHook(() => useActiveTrip('t'));
    await act(async () => {});
    mockRefetch.mockClear();
    await act(async () => jest.advanceTimersByTime(5_000));
    expect(mockRefetch).toHaveBeenCalledTimes(1);
    mockError = new CombinedGraphQLErrors({
      errors: [
        { message: 'Không tìm thấy chuyến đang diễn ra.', extensions: { code: 'NOT_FOUND' } },
      ],
    });
    await r.rerender({});
    expect(r.result.current.view).toBeUndefined();
    expect(mockRemove).toHaveBeenCalled();
    await act(async () => jest.advanceTimersByTime(30_000));
    expect(mockRefetch).toHaveBeenCalledTimes(1);
    await r.unmount();
  } finally {
    jest.useRealTimers();
  }
});

it('retries temporary network loss with a bounded budget while retaining only driver GPS', async () => {
  jest.useFakeTimers();
  try {
    const r = await renderHook(() => useActiveTrip('t'));
    await act(async () => {});
    mockRefetch.mockClear();
    mockError = new Error('Network request failed');
    mockRefetch.mockRejectedValue(mockError);
    await r.rerender({});
    expect(r.result.current.view).toBeUndefined();
    expect(mockRemove).not.toHaveBeenCalled();
    for (const delay of [2000, 5000, 10000]) await act(async () => jest.advanceTimersByTime(delay));
    expect(mockRefetch).toHaveBeenCalledTimes(3);
    await act(async () => jest.advanceTimersByTime(60_000));
    expect(mockRefetch).toHaveBeenCalledTimes(3);
    mockError = undefined;
    mockRefetch.mockResolvedValue({});
    await r.rerender({});
    await act(async () => jest.advanceTimersByTime(5_000));
    expect(mockRefetch).toHaveBeenCalledTimes(4);
    await r.unmount();
  } finally {
    jest.useRealTimers();
  }
});

it('allows the owner cached pickup code during transport loss but never after access revocation', async () => {
  mockData.activeTrip.role = 'PASSENGER';
  const r = await renderHook(() => useActiveTrip('t', 'b'));
  mockError = new Error('Network request failed');
  await r.rerender({});
  expect(r.result.current.view).toBeUndefined();
  expect(r.result.current.offlineBoardingBookingId).toBe('b');
  mockError = new CombinedGraphQLErrors({
    errors: [{ message: 'Không tìm thấy chuyến', extensions: { code: 'NOT_FOUND' } }],
  });
  await r.rerender({});
  expect(r.result.current.offlineBoardingBookingId).toBeUndefined();
  await r.unmount();
});
