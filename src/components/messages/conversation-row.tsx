import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Avatar, RecurringBadge } from '@/components/ui/primitives';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { ConversationPreview } from '@/hooks/use-conversations';
import { formatMessageTime } from '@/lib/format-date';

interface Props {
  preview: ConversationPreview;
  onPress: (preview: ConversationPreview) => void;
}

export const ConversationRow = React.memo(function ConversationRow({ preview, onPress }: Props) {
  const handlePress = useCallback(() => onPress(preview), [onPress, preview]);
  const hasUnread = preview.unreadCount > 0;
  const roleLabel = preview.counterpartIsDriver ? 'Tài xế' : 'Hành khách';

  return (
    <Pressable
      onPress={handlePress}
      className="min-h-[64px] flex-row items-center py-3 active:opacity-70"
      accessibilityRole="button"
      accessibilityLabel={`Tin nhắn với ${preview.name}, ${roleLabel}${preview.isRecurring ? ', định kỳ' : ''}${
        hasUnread ? `, ${preview.unreadCount} tin chưa đọc` : ''
      }`}
    >
      <Avatar name={preview.name} uri={preview.avatarUrl} size={48} />
      <View className="min-w-0 flex-1 ml-3">
        <View className="flex-row flex-wrap items-center gap-1.5">
          <Text
            className={`min-w-0 shrink text-[15px] text-ink ${hasUnread ? 'font-bold' : 'font-semibold'}`}
            numberOfLines={1}
          >
            {preview.name}
          </Text>
          <View className="shrink-0 flex-row items-center gap-0.5">
            <UberGlyph
              name={preview.counterpartIsDriver ? 'driver' : 'account'}
              size={15}
              tone="muted"
            />
            <Text
              className="text-xs font-medium text-muted"
              style={{ flexShrink: 0 }}
              numberOfLines={1}
            >
              {roleLabel.replace(' ', '\u00A0')}
            </Text>
          </View>
          {preview.isRecurring && <RecurringBadge className="shrink-0" />}
          {hasUnread && (
            <View className="ml-auto h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-primary px-1.5">
              <Text className="text-[11px] font-bold text-on-primary">{preview.unreadCount}</Text>
            </View>
          )}
        </View>
        <View className="mt-0.5 flex-row items-center gap-2">
          <Text
            className={`flex-1 text-sm ${hasUnread ? 'text-ink font-medium' : 'text-muted'}`}
            numberOfLines={1}
          >
            {preview.lastMessageFromMe ? `Bạn: ${preview.lastMessage}` : preview.lastMessage}
          </Text>
          <Text className="shrink-0 text-xs text-muted">
            {formatMessageTime(preview.lastMessageAt)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
});
