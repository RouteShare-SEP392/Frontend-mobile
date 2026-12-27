import { act, renderHook } from '@testing-library/react-native';
import { useNotificationInbox } from '@/hooks/use-notification-inbox';

const mockPush = jest.fn();
const mockMark = jest.fn();
const mockFetchMore = jest.fn();
const mockRefetch = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useFocusEffect: jest.fn(),
}));
jest.mock('@apollo/client/react', () => ({
  useQuery: () => ({
    data: { myNotifications: { items: [], hasNextPage: true, endCursor: 'cursor' } },
    loading: false,
    networkStatus: 7,
    refetch: mockRefetch,
    fetchMore: mockFetchMore,
  }),
  useMutation: () => [mockMark],
  useApolloClient: () => ({}),
}));
beforeEach(() => {
  jest.clearAllMocks();
  mockMark.mockRejectedValue(new Error('network'));
});

it('guards concurrent load-more taps and keeps a retry when a page fails', async () => {
  let reject!: (error: Error) => void;
  mockFetchMore.mockReturnValue(
    new Promise((_, fail) => {
      reject = fail;
    }),
  );
  const { result } = await renderHook(() => useNotificationInbox());
  await act(async () => {
    void result.current.loadMore();
    void result.current.loadMore();
  });
  expect(mockFetchMore).toHaveBeenCalledTimes(1);
  await act(async () => reject(new Error('network')));
  expect(result.current.moreError).toBeTruthy();
  mockFetchMore.mockResolvedValue({});
  await act(async () => result.current.loadMore());
  expect(mockFetchMore).toHaveBeenCalledTimes(2);
});

it.each(['driver.document.rejected', 'vehicle.document.approved'])(
  'opens the driver papers from a %s notice',
  async (notificationType) => {
    mockMark.mockResolvedValue({ data: {} });
    const { result } = await renderHook(() => useNotificationInbox());
    await act(async () =>
      result.current.open({
        id: 'notice',
        notificationType,
        bookingId: null,
        tripId: null,
        title: 'Giấy tờ',
        body: 'Lý do',
        createdAt: '2026-12-27T01:00:00Z',
        readAt: '2026-12-27T01:00:00Z',
      }),
    );
    await act(async () => result.current.openSubject());
    expect(mockPush).toHaveBeenCalledWith('/driver-onboarding');
  },
);
