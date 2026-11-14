import React, { useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { Phone } from '@/components/ui/solid-icons';
import { IconButton } from '@/components/ui/icon-button';
import { Avatar } from '@/components/ui/primitives';
import { useChat } from '@/hooks/use-chat';
import { MessageBubble } from '@/components/messages/message-bubble';
import { ChatComposer } from '@/components/messages/chat-composer';
import { isSameDay } from '@/lib/format-date';
import { ChatMessage } from '@/types/message';

function keyExtractor(message: ChatMessage) {
  return message.id;
}

export default function ChatScreen() {
  const {
    conversation,
    messages,
    draft,
    setDraft,
    canSend,
    send,
    canCall,
    callParticipant,
    openBooking,
    goBack,
  } = useChat();

  // `messages` is newest-first (inverted list): the chronologically previous message is index + 1.
  const renderItem = useCallback<ListRenderItem<ChatMessage>>(
    ({ item, index }) => {
      const previous = messages[index + 1];
      const showDay =
        !previous || !isSameDay(new Date(previous.createdAt), new Date(item.createdAt));
      return <MessageBubble message={item} showDay={showDay} />;
    },
    [messages],
  );

  return (
    <SafeAreaView className="flex-1 bg-surface-muted" edges={['top']}>
      {/* ── Header ── */}
      <View className="flex-row items-center px-2 py-2">
        <IconButton icon={ArrowLeft} accessibilityLabel="Quay lại" onPress={goBack} tone="ink" />
        {conversation && (
          <>
            {/* Tapping the person opens the booking this conversation is about. */}
            <Pressable
              onPress={openBooking}
              className="flex-1 flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel={`${conversation.participant.name}, xem chuyến ${conversation.tripCode}`}
            >
              <Avatar
                name={conversation.participant.name}
                uri={conversation.participant.avatarUrl}
                size={40}
              />
              <View className="flex-1 ml-2">
                <Text className="text-[15px] font-bold text-ink" numberOfLines={1}>
                  {conversation.participant.name}
                </Text>
                <Text className="text-xs text-muted" numberOfLines={1}>
                  {conversation.vehicleLabel ||
                    `${conversation.tripCode} · ${conversation.routeLabel}`}
                </Text>
              </View>
            </Pressable>
            {canCall && (
              <IconButton
                icon={Phone}
                accessibilityLabel={`Gọi ${conversation.participant.name}`}
                variant="outline"
                tone="ink"
                onPress={callParticipant}
                className="mr-2"
              />
            )}
          </>
        )}
      </View>

      {conversation ? (
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <FlatList
            data={messages}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            inverted
            className="flex-1"
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              // Inverted list flips its children; flip back so the hint reads upright.
              <View style={styles.flip} className="items-center px-8 py-10">
                <Text className="text-sm text-muted text-center">
                  Hãy chào {conversation.participant.name} và hẹn điểm đón nhé.
                </Text>
              </View>
            }
          />
          <ChatComposer value={draft} onChangeText={setDraft} canSend={canSend} onSend={send} />
        </KeyboardAvoidingView>
      ) : (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-sm text-muted text-center">Không tìm thấy cuộc trò chuyện.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 16, paddingVertical: 8, flexGrow: 1 },
  flip: { transform: [{ scaleY: -1 }] },
});
