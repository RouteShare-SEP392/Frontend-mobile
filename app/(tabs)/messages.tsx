import React, { useCallback } from 'react';
import { View, Text, FlatList, type ListRenderItem } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { LoadingState } from '@/components/ui/states';
import { useConversations, type ConversationPreview } from '@/hooks/use-conversations';
import { ConversationRow } from '@/components/messages/conversation-row';
import { useAuth } from '@/context/auth.context';

function keyExtractor(preview: ConversationPreview) {
  return preview.id;
}

function ConversationGap() {
  return <View className="h-1.5" />;
}

export default function MessagesScreen() {
  const { user } = useAuth();
  return <MessagesInbox key={user?.id ?? 'guest'} />;
}

function MessagesInbox() {
  const { previews, openChat, loadMore, refresh, loading, initialLoading, error } =
    useConversations();

  const renderItem = useCallback<ListRenderItem<ConversationPreview>>(
    ({ item }) => <ConversationRow preview={item} onPress={openChat} />,
    [openChat],
  );

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <View className="px-5 pt-4 pb-2">
        <View className="mb-2 flex-row items-center gap-2">
          <UberTileIcon name="chat" size={32} />
          <Text className="text-2xl font-bold text-ink">Tin nhắn</Text>
        </View>
        <Text className="text-xs text-muted">Tin nhắn theo lượt đặt chỗ và đăng ký định kỳ.</Text>
      </View>

      <FlatList
        data={previews}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={ConversationGap}
        onEndReached={() => void loadMore()}
        refreshing={loading && previews.length > 0}
        onRefresh={refresh}
        contentContainerClassName="grow px-5"
        ListEmptyComponent={
          initialLoading ? (
            <View className="flex-1 items-center justify-center">
              <LoadingState />
            </View>
          ) : (
            <View className="items-center justify-center py-20 px-6">
              <Text className="text-sm font-semibold text-ink">
                {error ? 'Không tải được tin nhắn' : 'Chưa có tin nhắn'}
              </Text>
              {error && (
                <Text className="mt-2 text-primary" onPress={refresh}>
                  Thử lại
                </Text>
              )}
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
