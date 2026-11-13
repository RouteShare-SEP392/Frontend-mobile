// B20 Messages — conversation list ("Tin nhắn" tab), 3.2.28.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ProtoScreen } from '../../kit/layout';
import { Avatar } from '../../kit/primitives';
import { CONVERSATIONS } from '../../mock/data';
import { useGo } from '../../navigation';

export function MessagesScreen() {
  const go = useGo();
  return (
    <ProtoScreen bare background="bg-surface">
      <Text className="text-2xl font-bold text-ink mb-2">Tin nhắn</Text>
      <Text className="text-xs text-muted mb-4">
        Chỉ nhắn được với người cùng chuyến, đến 24 giờ sau khi chuyến kết thúc.
      </Text>
      {CONVERSATIONS.map((conversation) => (
        <Pressable
          key={conversation.id}
          onPress={() => go('chat')}
          className="flex-row items-center py-3 border-b border-neutral-100 min-h-[64px]"
        >
          <Avatar name={conversation.name} size={48} />
          <View className="flex-1 ml-3">
            <View className="flex-row justify-between">
              <Text className="text-[15px] font-semibold text-ink">{conversation.name}</Text>
              <Text className="text-xs text-muted">{conversation.time}</Text>
            </View>
            <View className="flex-row items-center mt-0.5">
              <Text
                className={`flex-1 text-sm ${conversation.unread ? 'text-ink font-medium' : 'text-muted'}`}
                numberOfLines={1}
              >
                {conversation.last}
              </Text>
              {conversation.unread ? (
                <View className="min-w-[20px] h-5 rounded-full bg-primary items-center justify-center px-1.5 ml-2">
                  <Text className="text-[11px] font-bold text-on-primary">
                    {conversation.unread}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </Pressable>
      ))}
    </ProtoScreen>
  );
}
