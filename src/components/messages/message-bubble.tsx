import React from 'react';
import { View, Text } from 'react-native';
import { ChatMessage, ME } from '@/types/message';
import { formatChatDay, formatTime } from '@/lib/format-date';

interface Props {
  message: ChatMessage;
  /** First message of its day — renders the day pill above the bubble. */
  showDay: boolean;
}

export const MessageBubble = React.memo(function MessageBubble({ message, showDay }: Props) {
  const isMine = message.senderId === ME;

  return (
    <View>
      {showDay && (
        <View className="self-center bg-surface/70 rounded-full px-3 py-1 my-3">
          <Text className="text-xs text-muted">{formatChatDay(message.createdAt)}</Text>
        </View>
      )}
      <View className={`mb-3 max-w-[80%] ${isMine ? 'self-end' : 'self-start'}`}>
        <View className={`rounded-2xl px-4 py-2.5 ${isMine ? 'bg-primary' : 'bg-surface'}`}>
          <Text className={`text-[15px] ${isMine ? 'text-on-primary' : 'text-ink'}`}>
            {message.content}
          </Text>
          <Text
            className={`text-[11px] mt-1 text-right ${isMine ? 'text-on-primary/70' : 'text-muted'}`}
          >
            {formatTime(message.createdAt)}
          </Text>
        </View>
      </View>
    </View>
  );
});
