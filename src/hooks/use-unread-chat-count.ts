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
    let polling: ReturnType<typeof setInterval> | undefined;
    const refresh = () => void refetch().catch(() => undefined);
    const syncPolling = (active: boolean) => {
      if (polling) clearInterval(polling);
      polling = active ? setInterval(refresh, 15_000) : undefined;
    };
    // Push delivery is best effort, so reconcile the count while the app is visible.
    syncPolling(AppState.currentState === 'active');
    const unsubscribe = subscribeChatBanner((event) => {
      if (event) refresh();
    });
    const appState = AppState.addEventListener('change', (state) => {
      const active = state === 'active';
      syncPolling(active);
      if (active) refresh();
    });
    return () => {
      unsubscribe();
      appState.remove();
      syncPolling(false);
    };
  }, [refetch]);
  return data?.myUnreadChatCount ?? 0;
}
