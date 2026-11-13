import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { useChat } from '@/hooks/use-chat';
import { MessageBubble } from '@/components/messages/message-bubble';
import { ChatInput } from '@/components/messages/chat-input';
import { QuickReplies } from '@/components/messages/quick-replies';
import { ChatMessage } from '@/types/message';

function keyExtractor(message: ChatMessage) {
  return message.id;
}

const renderItem: ListRenderItem<ChatMessage> = ({ item }) => <MessageBubble message={item} />;

export default function ChatScreen() {
  const {
    conversation,
    messages,
    draft,
    setDraft,
    canSend,
    send,
    sendQuickReply,
    openBooking,
    goBack,
  } = useChat();

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={['top', 'bottom']}>
      {/* ── Header ── */}
      <View className="flex-row items-center px-2 py-2 border-b border-border">
        <TouchableOpacity
          onPress={goBack}
          className="w-11 h-11 items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Icon icon={ChevronLeft} size="lg" tone="ink" />
        </TouchableOpacity>
        {conversation && (
          // Tapping the header opens the booking this conversation is about.
          <TouchableOpacity
            onPress={openBooking}
            className="flex-1 flex-row items-center"
            accessibilityRole="button"
            accessibilityLabel={`Xem chuyến ${conversation.tripCode}`}
          >
            <View className="w-9 h-9 rounded-full bg-primary-soft items-center justify-center mr-2.5">
              <Text className="text-primary font-bold text-xs">
                {conversation.participant.initials}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-[15px] font-bold text-ink" numberOfLines={1}>
                {conversation.participant.name}
              </Text>
              <Text className="text-xs text-muted" numberOfLines={1}>
                {conversation.tripCode} · {conversation.routeLabel}
              </Text>
            </View>
            <Icon icon={ChevronRight} size="md" tone="subtle" style={styles.headerChevron} />
          </TouchableOpacity>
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
            className="flex-1 bg-canvas"
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
          />
          <QuickReplies onSend={sendQuickReply} />
          <ChatInput value={draft} onChangeText={setDraft} canSend={canSend} onSend={send} />
        </KeyboardAvoidingView>
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted">Không tìm thấy cuộc trò chuyện.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  listContent: { paddingVertical: 12 },
  headerChevron: { marginRight: 8 },
});
