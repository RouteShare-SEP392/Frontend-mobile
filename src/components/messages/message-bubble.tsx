import React from 'react';
import { View, Text } from 'react-native';
import { ChatMessage, ME } from '@/types/message';
import { formatBubbleTime } from '@/lib/format-date';

interface Props {
  message: ChatMessage;
}

export const MessageBubble = React.memo(function MessageBubble({ message }: Props) {
  const isMine = message.senderId === ME;

  return (
    <View className={`px-4 my-1 ${isMine ? 'items-end' : 'items-start'}`}>
      <View
        className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl ${
          isMine ? 'bg-brand-700 rounded-br-md' : 'bg-white border border-gray-100 rounded-bl-md'
        }`}
      >
        <Text className={`text-sm ${isMine ? 'text-white' : 'text-ink'}`}>{message.content}</Text>
      </View>
      <Text className="text-xs text-muted mt-0.5 mx-1">{formatBubbleTime(message.createdAt)}</Text>
    </View>
  );
});
