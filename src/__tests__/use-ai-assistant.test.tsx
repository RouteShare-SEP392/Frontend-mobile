import { act, renderHook } from '@testing-library/react-native';
import { clearAiAssistantSession, useAiAssistant } from '@/hooks/use-ai-assistant';

const mockMutate = jest.fn();
jest.mock('@/graphql/apollo-client', () => ({
  apolloClient: { mutate: (...args: unknown[]) => mockMutate(...args) },
}));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'request-id' }));

beforeEach(() => {
  clearAiAssistantSession();
  mockMutate.mockReset();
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
