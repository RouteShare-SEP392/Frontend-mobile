import React, { useCallback } from 'react';
import { View, Text, FlatList, type ListRenderItem } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageSquare } from 'lucide-react-native';
import { useConversations, type ConversationPreview } from '@/hooks/use-conversations';
import { ConversationRow } from '@/components/messages/conversation-row';
import { colors } from '@/theme/colors';

function keyExtractor(preview: ConversationPreview) {
  return preview.id;
}

function Separator() {
  return <View className="h-px bg-gray-100 ml-20" />;
}

export default function MessagesScreen() {
  const { previews, openChat } = useConversations();

  const renderItem = useCallback<ListRenderItem<ConversationPreview>>(
    ({ item }) => <ConversationRow preview={item} onPress={openChat} />,
    [openChat],
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <View className="px-5 pt-4 pb-3 border-b border-gray-100">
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
            <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mb-3">
              <MessageSquare size={28} color={colors.textSubtle} />
            </View>
            <Text className="text-sm font-semibold text-ink">Hộp thư trống</Text>
            <Text className="text-xs text-muted mt-1 text-center max-w-[240px]">
              Khi bạn đặt chỗ một chuyến đi, bạn có thể nhắn tin với tài xế tại đây.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
