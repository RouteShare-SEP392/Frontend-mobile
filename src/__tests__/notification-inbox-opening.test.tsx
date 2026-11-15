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
