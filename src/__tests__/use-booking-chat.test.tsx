import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useBookingChat } from '../hooks/use-booking-chat';

const mockQuery = jest.fn();
const mockSend = jest.fn();
const mockMark = jest.fn();
jest.mock('@/graphql/apollo-client', () => ({
  apolloClient: { query: (...args: unknown[]) => mockQuery(...args) },
}));
jest.mock('@/features/booking-chat/use-booking-chat-updates', () => ({
  useBookingChatUpdates: () => {},
}));
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'b0c5e834-af04-483e-8735-44cd140704ed' }));
jest.mock('@apollo/client/react', () => ({
  useMutation: (document: { definitions: { name?: { value: string } }[] }) => [
    document.definitions.some((definition) => definition.name?.value === 'SendBookingChatMessage')
      ? mockSend
      : mockMark,
    { loading: false },
  ],
}));

it('loads persisted history and retries a failed send with the original request ID', async () => {
  const message = {
    id: 'old',
    position: '1',
    senderId: 'driver',
    body: 'hello',
    milestone: null,
    createdAt: '2026-11-19T01:00:00Z',
  };
  const page = {
    conversationId: 'conversation',
    canSend: true,
    accessRemainingMs: null,
    sendRemainingMs: null,
    messages: [message],
    nextCursor: null,
  };
  mockQuery.mockResolvedValue({ data: { bookingChatHistory: page } });
  mockSend.mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce({
    data: {
      sendBookingChatMessage: { ...message, id: 'new', position: '2', body: 'Tôi ở cổng B' },
    },
  });
  const { result } = await renderHook(() =>
    useBookingChat({ bookingId: 'booking', userId: 'passenger', enrollment: false }),
  );
  await waitFor(() => expect(result.current.messages).toEqual([message]));
  await act(async () => result.current.setDraft('Tôi ở cổng B'));
  await act(async () => result.current.submit());
  expect(result.current.pending?.text).toBe('Tôi ở cổng B');
  await act(async () => result.current.submit());
  expect(mockSend.mock.calls[0][0].variables).toEqual(mockSend.mock.calls[1][0].variables);
  expect(result.current.messages.map((item) => item.id)).toEqual(['old', 'new']);
  expect(result.current.pending).toBeUndefined();
});
