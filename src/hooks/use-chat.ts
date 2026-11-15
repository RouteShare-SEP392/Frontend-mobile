import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Linking } from 'react-native';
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

  const openBooking = useCallback(() => {
    if (conversation) {
      router.push({ pathname: '/booking/[id]', params: { id: conversation.bookingId } });
    }
  }, [conversation, router]);

  const phone = conversation?.participant.phone || null;
  const callParticipant = useCallback(() => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch(() =>
      Alert.alert(
        'Không thể gọi điện',
        'Thiết bị không hỗ trợ gọi điện. Vui lòng gọi số ' + phone + '.',
      ),
    );
  }, [phone]);

  // Deep links can open a chat with nothing behind it — fall back to the Tin nhắn tab.
  const goBack = useCallback(
    () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/messages')),
    [router],
  );

  return {
    conversation,
    messages,
    draft,
    setDraft,
    canSend,
    send,
    canCall: !!phone,
    callParticipant,
    openBooking,
    goBack,
  };
}
