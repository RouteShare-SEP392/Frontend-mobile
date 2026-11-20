import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { subscribeChatBanner } from '@/features/booking-chat/chat-notification-state';

const UNREAD_CHAT_COUNT = gql`
  query MyUnreadChatCount {
    myUnreadChatCount
  }
`;

export function useUnreadChatCount() {
  const { data, refetch } = useQuery<{ myUnreadChatCount: number }>(UNREAD_CHAT_COUNT, {
    fetchPolicy: 'no-cache',
  });
  useEffect(() => {
    const refresh = () => void refetch().catch(() => undefined);
    const unsubscribe = subscribeChatBanner((event) => {
      if (event) refresh();
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      unsubscribe();
      appState.remove();
    };
  }, [refetch]);
  return data?.myUnreadChatCount ?? 0;
}
