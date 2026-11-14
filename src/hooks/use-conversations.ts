import { useCallback, useMemo } from 'react';
import { useRouter } from 'expo-router';
import { countUnread, useMessagesStore } from '@/stores/use-messages-store';
import { Conversation } from '@/types/message';

export interface ConversationPreview {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string | null;
  tripCode: string;
  routeLabel: string;
  lastMessage: string;
  lastMessageFromMe: boolean;
  lastMessageAt: string;
  unreadCount: number;
}

function toPreview(c: Conversation): ConversationPreview {
  const last = c.messages[c.messages.length - 1];
  return {
    id: c.id,
    name: c.participant.name,
    initials: c.participant.initials,
    avatarUrl: c.participant.avatarUrl,
    tripCode: c.tripCode,
    routeLabel: c.routeLabel,
    lastMessage: last?.content ?? '',
    lastMessageFromMe: last?.senderId !== c.participant.id,
    lastMessageAt: last?.createdAt ?? '',
    unreadCount: countUnread(c),
  };
}

export function useConversations() {
  const router = useRouter();
  const conversations = useMessagesStore((state) => state.conversations);

  // Newest activity first.
  const previews = useMemo(
    () => conversations.map(toPreview).sort((a, b) => (a.lastMessageAt < b.lastMessageAt ? 1 : -1)),
    [conversations],
  );

  const openChat = useCallback(
    (id: string) => router.push({ pathname: '/chat/[id]', params: { id } }),
    [router],
  );

  return { previews, openChat };
}
