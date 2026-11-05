import { act, renderHook } from '@testing-library/react-native';
import { useTripEditWindow } from '@/hooks/use-trip-edit-window';

let mockPolicy: number | undefined = 30;
jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({
    data: { appSettings: { tripEditCutoffMinutes: mockPolicy } },
    refetch: jest.fn(),
  }),
}));

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2026-11-05T00:29:59.999Z'));
  mockPolicy = 30;
});
afterEach(() => jest.useRealTimers());

it('closes a mounted editor exactly at the deadline without polling', async () => {
  const { result, unmount } = await renderHook(() =>
    useTripEditWindow({ departureTime: '2026-11-05T01:00:00Z', status: 'PUBLISHED' }),
  );
  expect(result.current.blocked).toBe(false);
  await act(async () => jest.advanceTimersByTime(1));
  expect(result.current.blocked).toBe(true);
  expect(result.current.message).toContain('hạn chỉnh sửa');
  await unmount();
});

it('keeps editing closed when the server policy is unavailable', async () => {
  mockPolicy = undefined;
  const { result } = await renderHook(() =>
    useTripEditWindow({ departureTime: '2026-11-05T01:00:00Z', status: 'PUBLISHED' }),
  );
  expect(result.current.blocked).toBe(true);
});
