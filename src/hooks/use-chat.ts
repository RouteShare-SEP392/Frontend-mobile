import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMessagesStore } from '@/stores/use-messages-store';

export function useChat() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversation = useMessagesStore((state) => state.conversations.find((c) => c.id === id));
  const sendMessage = useMessagesStore((state) => state.sendMessage);
  const markAsRead = useMessagesStore((state) => state.markAsRead);
  const [draft, setDraft] = useState('');

  // Opening the chat reads everything in it.
  useEffect(() => {
    if (id) markAsRead(id);
  }, [id, markAsRead, conversation?.messages.length]);

  // Newest first — the list is rendered inverted so it sticks to the bottom.
  const messages = useMemo(
    () => (conversation ? [...conversation.messages].reverse() : []),
    [conversation],
  );

  const canSend = draft.trim().length > 0;

  const send = useCallback(() => {
    const content = draft.trim();
    if (!content || !id) return;
    sendMessage(id, content);
    setDraft('');
  }, [draft, id, sendMessage]);

  // Quick replies send as-is, except templates with "…" which go to the input to finish.
  const sendQuickReply = useCallback(
    (text: string) => {
      if (!id) return;
      if (text.includes('…')) setDraft(text);
      else sendMessage(id, text);
    },
    [id, sendMessage],
  );

  const openBooking = useCallback(() => {
    if (conversation) {
      router.push({ pathname: '/booking/[id]', params: { id: conversation.bookingId } });
    }
  }, [conversation, router]);

  const goBack = useCallback(() => router.back(), [router]);

  return {
    conversation,
    messages,
    draft,
    setDraft,
    canSend,
    send,
    sendQuickReply,
    openBooking,
    goBack,
  };
}
