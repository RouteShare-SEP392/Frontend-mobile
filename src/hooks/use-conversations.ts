import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';
import { useAuth } from '@/context/auth.context';
import { subscribeChatBanner } from '@/features/booking-chat/chat-notification-state';
import { useTabRevisitRefresh } from './use-tab-revisit-refresh';

export interface ConversationPreview {
  id: string;
  bookingId: string | null;
  enrollmentId: string | null;
  name: string;
  avatarUrl: string | null;
  counterpartIsDriver: boolean;
  isRecurring: boolean;
  lastMessage: string;
  lastMessageFromMe: boolean;
  lastMessageAt: string;
  unreadCount: number;
}

const CHAT_INBOX = gql`
  query MyChatInbox($offset: Int = 0) {
    myChatInbox(offset: $offset) {
      id
      bookingId
      enrollmentId
      name
      avatarUrl
      counterpartIsDriver
      isRecurring
      lastMessage
      lastMessageFromMe
      lastMessageAt
      unreadCount
    }
  }
`;

export function useConversations() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id;
  const query = useQuery<{ myChatInbox: ConversationPreview[] }>(CHAT_INBOX, {
    variables: { offset: 0 },
    fetchPolicy: 'no-cache',
    skip: !user,
  });
  const { refetch, fetchMore } = query;
  const busy = useRef(false);
  const previews = user ? (query.data?.myChatInbox ?? []) : [];
  const refresh = useCallback(() => {
    if (userId) void refetch().catch(() => undefined);
  }, [userId, refetch]);
  useTabRevisitRefresh(() => {
    if (!query.loading) refresh();
  }, userId);
  useFocusEffect(
    useCallback(() => {
      return subscribeChatBanner((event) => {
        if (event) refresh();
      });
    }, [refresh]),
  );

  const loadMore = async () => {
    if (!previews.length || previews.length % 30 !== 0 || busy.current || query.loading) return;
    busy.current = true;
    try {
      await fetchMore({
        variables: { offset: previews.length },
        updateQuery: (previous, { fetchMoreResult }) => ({
          myChatInbox: [
            ...new Map(
              [...previous.myChatInbox, ...fetchMoreResult.myChatInbox].map((item) => [
                item.id,
                item,
              ]),
            ).values(),
          ],
        }),
      });
    } catch {
      // Keep the current page available so scrolling can retry.
    } finally {
      busy.current = false;
    }
  };

  const openChat = useCallback(
    (preview: ConversationPreview) => {
      if (preview.enrollmentId) {
        router.push({ pathname: '/booking-chat', params: { enrollmentId: preview.enrollmentId } });
      } else if (preview.bookingId) {
        router.push({ pathname: '/booking-chat', params: { bookingId: preview.bookingId } });
      }
    },
    [router],
  );

  return {
    previews,
    openChat,
    loadMore,
    refresh,
    loading: query.loading,
    initialLoading: query.loading && !query.data,
    error: query.error,
  };
}
