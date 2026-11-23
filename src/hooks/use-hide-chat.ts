import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

const HIDE_CHAT = gql`
  mutation HideChatForMe($conversationId: ID!) {
    hideChatForMe(conversationId: $conversationId)
  }
`;

export function useHideChat() {
  const [hide, { error: hideError, loading: hiding }] = useMutation<{ hideChatForMe: boolean }>(
    HIDE_CHAT,
  );
  const hideConversation = async (conversationId: string) => {
    if (hiding) return false;
    try {
      const result = await hide({
        variables: { conversationId },
        refetchQueries: ['MyUnreadChatCount', 'MyChatInbox'],
      });
      return result.data?.hideChatForMe === true;
    } catch {
      return false;
    }
  };
  return { hideConversation, hiding, hideError };
}
