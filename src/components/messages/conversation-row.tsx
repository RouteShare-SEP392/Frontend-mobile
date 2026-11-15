import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Avatar } from '@/components/ui/primitives';
import { ConversationPreview } from '@/hooks/use-conversations';
import { formatMessageTime } from '@/lib/format-date';

interface Props {
  preview: ConversationPreview;
  onPress: (id: string) => void;
}

export const ConversationRow = React.memo(function ConversationRow({ preview, onPress }: Props) {
  const handlePress = useCallback(() => onPress(preview.id), [onPress, preview.id]);
  const hasUnread = preview.unreadCount > 0;

  return (
    <Pressable
      onPress={handlePress}
      className="flex-row items-center py-3 border-b border-neutral-100 min-h-[64px] active:opacity-70"
      accessibilityRole="button"
      accessibilityLabel={`Tin nhắn với ${preview.name}${
        hasUnread ? `, ${preview.unreadCount} tin chưa đọc` : ''
      }`}
    >
      <Avatar name={preview.name} uri={preview.avatarUrl} size={48} />
      <View className="flex-1 ml-3">
        <View className="flex-row justify-between items-center">
          <Text className="flex-1 text-[15px] font-semibold text-ink" numberOfLines={1}>
            {preview.name}
          </Text>
          <Text className="text-xs text-muted ml-2">
            {formatMessageTime(preview.lastMessageAt)}
          </Text>
        </View>
        <View className="flex-row items-center mt-0.5">
          <Text
            className={`flex-1 text-sm ${hasUnread ? 'text-ink font-medium' : 'text-muted'}`}
            numberOfLines={1}
          >
            {preview.lastMessageFromMe ? `Bạn: ${preview.lastMessage}` : preview.lastMessage}
          </Text>
          {hasUnread && (
            <View className="min-w-[20px] h-5 rounded-full bg-primary items-center justify-center px-1.5 ml-2">
              <Text className="text-[11px] font-bold text-on-primary">{preview.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
});
