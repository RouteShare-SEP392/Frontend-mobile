import React, { useCallback } from 'react';
import { View, Text, FlatList, type ListRenderItem } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { useConversations, type ConversationPreview } from '@/hooks/use-conversations';
import { ConversationRow } from '@/components/messages/conversation-row';

function keyExtractor(preview: ConversationPreview) {
  return preview.id;
}

function Separator() {
  return <View className="h-px bg-border ml-20" />;
}

export default function MessagesScreen() {
  const { previews, openChat } = useConversations();

  const renderItem = useCallback<ListRenderItem<ConversationPreview>>(
    ({ item }) => <ConversationRow preview={item} onPress={openChat} />,
    [openChat],
  );

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={['top']}>
      <View className="px-5 pt-4 pb-3 border-b border-border">
        <Text className="text-2xl font-bold text-ink">Tin nhắn</Text>
        <Text className="text-xs text-muted mt-0.5">
          Trao đổi điểm đón và thời gian với người đi cùng chuyến
        </Text>
      </View>

      <FlatList
        data={previews}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={
          <View className="items-center justify-center py-20 px-6">
            <View className="mb-3">
              <UberTileIcon name="chat" size={56} />
            </View>
            <Text className="text-sm font-semibold text-ink">Nhắn tin sắp ra mắt</Text>
            <Text className="text-xs text-muted mt-1 text-center max-w-[240px]">
              Tính năng nhắn tin với người đi cùng chuyến đang được hoàn thiện. Thông báo về đặt chỗ
              và chuyến đi vẫn được gửi đầy đủ trong mục Thông báo.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
