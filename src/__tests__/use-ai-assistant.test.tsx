import { act, renderHook } from '@testing-library/react-native';
import { clearAiAssistantSession, useAiAssistant } from '@/hooks/use-ai-assistant';

const mockMutate = jest.fn();
const mockQuery = jest.fn();
jest.mock('@/graphql/apollo-client', () => ({
  apolloClient: {
    mutate: (...args: unknown[]) => mockMutate(...args),
    query: (...args: unknown[]) => mockQuery(...args),
  },
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'request-id' }));

beforeEach(() => {
  clearAiAssistantSession();
  mockMutate.mockReset();
  mockQuery.mockReset();
});

it('rejects an old result set and clears the cached results when the session expires', async () => {
  const current = {
    id: 'session',
    messages: [],
    resultSetId: 'old',
    results: [{ tripId: 'old-trip' }],
  };
  mockMutate.mockResolvedValueOnce({ data: { openAssistantConversation: current } });
  const { result, unmount } = await renderHook(() => useAiAssistant('owner'));
  await act(async () => {
    await result.current.startNew();
  });
  mockQuery.mockResolvedValueOnce({
    data: {
      assistantConversation: { ...current, resultSetId: 'new', results: [{ tripId: 'next-trip' }] },
    },
  });
  await act(async () => {
    expect(await result.current.validateResult('old-trip', 'old')).toBe(false);
  });
  expect(result.current.conversation?.resultSetId).toBe('new');
  mockMutate.mockResolvedValueOnce({ data: { sendAssistantTurn: { status: 'EXPIRED' } } });
  await act(async () => {
    await result.current.send('Tìm chuyến');
  });
  expect(result.current.conversation).toBeUndefined();
  expect(result.current.error).toContain('Phiên trò chuyện đã kết thúc');
  await unmount();
});

it('retries through GraphQL with the same message ID and resumes only for the owner', async () => {
  const conversation = { id: 'session-id', messages: [] };
  mockMutate
    .mockResolvedValueOnce({ data: { openAssistantConversation: conversation } })
    .mockRejectedValueOnce(new Error('timeout'))
    .mockResolvedValueOnce({
      data: {
        sendAssistantTurn: {
          status: 'OK',
          conversation: { ...conversation, choiceId: 'choice-id' },
        },
      },
    });
  const { result, unmount } = await renderHook(() => useAiAssistant('owner'));
  await act(async () => {
    await result.current.send('Tìm chuyến');
  });
  await act(async () => {
    await result.current.send('Tìm chuyến');
  });
  expect(mockMutate.mock.calls[1][0].variables).toEqual(mockMutate.mock.calls[2][0].variables);
  expect(mockMutate.mock.calls[2][0].variables.input).toMatchObject({
    conversationId: 'session-id',
    messageId: 'request-id',
    text: 'Tìm chuyến',
  });
  await unmount();
  const resumed = await renderHook(() => useAiAssistant('owner'));
  expect(resumed.result.current.conversation?.choiceId).toBe('choice-id');
  await resumed.unmount();
  const other = await renderHook(() => useAiAssistant('other'));
  expect(other.result.current.conversation).toBeUndefined();
});
