import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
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
    <TouchableOpacity
      onPress={handlePress}
      className="flex-row items-center px-5 py-3.5 bg-white active:bg-gray-50"
      accessibilityRole="button"
      accessibilityLabel={`Tin nhắn với ${preview.name}${
        hasUnread ? `, ${preview.unreadCount} tin chưa đọc` : ''
      }`}
    >
      <View className="w-12 h-12 rounded-full bg-emerald-100 items-center justify-center mr-3">
        <Text className="text-emerald-800 font-bold text-sm">{preview.initials}</Text>
      </View>

      <View className="flex-1">
        <View className="flex-row items-center">
          <Text className="flex-1 text-[15px] font-bold text-gray-900" numberOfLines={1}>
            {preview.name}
          </Text>
          <Text
            className={`text-xs ml-2 ${hasUnread ? 'text-emerald-600 font-bold' : 'text-gray-400'}`}
          >
            {formatMessageTime(preview.lastMessageAt)}
          </Text>
        </View>
        <Text className="text-[11px] text-gray-400 mt-0.5" numberOfLines={1}>
          {preview.tripCode} · {preview.routeLabel}
        </Text>
        <View className="flex-row items-center mt-1">
          <Text
            className={`flex-1 text-sm ${hasUnread ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}
            numberOfLines={1}
          >
            {preview.lastMessageFromMe ? `Bạn: ${preview.lastMessage}` : preview.lastMessage}
          </Text>
          {hasUnread && (
            <View className="min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-600 items-center justify-center ml-2">
              <Text className="text-white text-[11px] font-bold">{preview.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
});
