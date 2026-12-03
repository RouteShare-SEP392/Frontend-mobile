import { act, renderHook } from '@testing-library/react-native';
import { useRecurringTrips } from '@/hooks/use-recurring-trips';
import type { BatchPreview } from '@/graphql/recurring/recurring-trips';

const mockPublish = jest.fn(),
  mockRefresh = jest.fn();
let mockPreview: BatchPreview;
jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({
    data: { previewRecurringBatch: mockPreview },
    refetch: mockRefresh,
    loading: false,
  }),
  useMutation: () => [mockPublish, { loading: false }],
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'request-1' }));
const mockShowWalletBlock = jest.fn();
jest.mock('@/hooks/use-publish-wallet', () => ({ usePublishWallet: () => mockShowWalletBlock }));
beforeEach(() => {
  mockPublish.mockReset();
  mockRefresh.mockReset();
  mockShowWalletBlock.mockClear();
  mockPreview = {
    template: {
      id: 't',
      version: 1,
      weekdays: [1, 3],
      localTime: '08:00',
      originName: 'A',
      destinationName: 'B',
    },
    windowStart: '2026-11-09',
    windowEnd: '2026-11-11',
    dates: [
      { localDate: '2026-11-09', departureTime: '2026-11-09T01:00:00Z', state: 'ELIGIBLE' },
      { localDate: '2026-11-11', departureTime: '2026-11-11T01:00:00Z', state: 'ELIGIBLE' },
    ],
  };
});

it('offers top-up on a wallet-blocked batch and preserves the selected request', async () => {
  const { result } = await renderHook(() => useRecurringTrips('t'));
  const reason = 'Bạn chưa mở ví tài xế. Mở ví để đăng chuyến.';
  mockPublish.mockResolvedValueOnce({
    data: {
      publishRecurringBatch: {
        batchId: 'b',
        state: 'BLOCKED',
        tripIds: [],
        outcomes: [
          {
            ...mockPreview.dates[0],
            state: 'BLOCKED',
            reason,
            reasonCode: 'DRIVER_FEE_BALANCE_EXHAUSTED',
          },
        ],
      },
    },
  });
  await act(async () => result.current.confirm());
  expect(mockShowWalletBlock).toHaveBeenCalledWith(reason);
  mockPublish.mockResolvedValueOnce({
    data: {
      publishRecurringBatch: {
        batchId: 'b',
        state: 'PUBLISHED',
        tripIds: ['one', 'two'],
        outcomes: [],
      },
    },
  });
  await act(async () => result.current.confirm());
  expect(mockPublish.mock.calls[1][0]).toEqual(mockPublish.mock.calls[0][0]);
});

it('preserves selected dates after a blocked result instead of selecting a replacement next week', async () => {
  const { result, rerender } = await renderHook(() => useRecurringTrips('t'));
  mockPublish.mockResolvedValueOnce({
    data: {
      publishRecurringBatch: {
        batchId: 'b',
        state: 'BLOCKED',
        tripIds: [],
        outcomes: [{ ...mockPreview.dates[0], state: 'BLOCKED', reason: 'Đã quá giờ' }],
      },
    },
  });
  mockRefresh.mockImplementation(async () => {
    mockPreview = {
      ...mockPreview,
      dates: [
        mockPreview.dates[1],
        { localDate: '2026-11-16', departureTime: '2026-11-16T01:00:00Z', state: 'ELIGIBLE' },
      ],
    };
  });
  await act(async () => result.current.confirm());
  await rerender(undefined);
  expect(result.current.dates).toEqual(['2026-11-11']);
  expect(result.current.result?.state).toBe('BLOCKED');
});

it('replays the original uncertain batch despite a refreshed template version and does not change selection', async () => {
  const { result, rerender } = await renderHook(() => useRecurringTrips('t'));
  mockPublish.mockRejectedValueOnce(new Error('lost response'));
  await act(async () => result.current.confirm());
  const original = mockPublish.mock.calls[0][0].variables.input;
  mockPreview = { ...mockPreview, template: { ...mockPreview.template, version: 2 }, dates: [] };
  await rerender(undefined);
  await act(async () => result.current.toggle('2026-11-16'));
  mockPublish.mockResolvedValueOnce({
    data: {
      publishRecurringBatch: {
        batchId: 'b',
        state: 'PUBLISHED',
        tripIds: ['one', 'two'],
        outcomes: [],
      },
    },
  });
  await act(async () => result.current.confirm());
  expect(mockPublish.mock.calls[1][0].variables.input).toEqual(original);
  expect(result.current.result?.tripIds).toEqual(['one', 'two']);
  expect(result.current.uncertain).toBe(false);
});

it('refreshes a definitively rejected version instead of locking the driver in an uncertain retry', async () => {
  const { result } = await renderHook(() => useRecurringTrips('t'));
  mockPublish.mockRejectedValueOnce({
    errors: [{ message: 'Lịch đã thay đổi. Vui lòng xem trước lại.' }],
  });
  mockRefresh.mockImplementation(async () => {
    mockPreview = { ...mockPreview, template: { ...mockPreview.template, version: 2 } };
  });
  await act(async () => result.current.confirm());
  expect(result.current.uncertain).toBe(false);
  expect(result.current.error).toBe('Lịch đã thay đổi. Vui lòng xem trước lại.');
  mockPublish.mockResolvedValueOnce({
    data: {
      publishRecurringBatch: { batchId: 'b', state: 'PUBLISHED', tripIds: ['one'], outcomes: [] },
    },
  });
  await act(async () => result.current.confirm());
  expect(mockPublish.mock.calls[1][0].variables.input.expectedVersion).toBe(2);
});
