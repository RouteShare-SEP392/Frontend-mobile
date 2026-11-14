import React, { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, type ListRenderItem } from 'react-native';
import { Phone } from '@/components/ui/solid-icons';
import { IconButton } from '@/components/ui/icon-button';
import { Avatar } from '@/components/ui/primitives';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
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

  const header = conversation ? (
    <ScreenHeader
      variant="plain"
      title={conversation.participant.name}
      subtitle={
        conversation.vehicleLabel || `${conversation.tripCode} · ${conversation.routeLabel}`
      }
      leading={
        <Avatar
          name={conversation.participant.name}
          uri={conversation.participant.avatarUrl}
          size={40}
        />
      }
      // Tapping the person opens the booking this conversation is about.
      onPressTitle={openBooking}
      titleAccessibilityLabel={`${conversation.participant.name}, xem chuyến ${conversation.tripCode}`}
      onBack={goBack}
      right={
        canCall ? (
          <IconButton
            icon={Phone}
            accessibilityLabel={`Gọi ${conversation.participant.name}`}
            variant="outline"
            tone="ink"
            onPress={callParticipant}
          />
        ) : null
      }
    />
  ) : (
    <ScreenHeader variant="plain" title="Tin nhắn" onBack={goBack} />
  );

  return (
    <Screen
      header={header}
      background="surface-muted"
      keyboardAvoiding={!!conversation}
      bottomInset={!conversation}
    >
      {conversation ? (
        <>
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
          {/* The composer pads itself for the home indicator. */}
          <ChatComposer value={draft} onChangeText={setDraft} canSend={canSend} onSend={send} />
        </>
      ) : (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-sm text-muted text-center">Không tìm thấy cuộc trò chuyện.</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 16, paddingVertical: 8, flexGrow: 1 },
  flip: { transform: [{ scaleY: -1 }] },
});
