// SRS #27 Notifications — grouped by Vietnam calendar day; each opens its subject.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Bell } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { NOTIFICATIONS } from '../../mock/data';
import { useGo, type PrototypeScreenId } from '../../navigation';

export function NotificationsScreen() {
  const go = useGo();
  const groups = Array.from(new Set(NOTIFICATIONS.map((item) => item.group)));
  return (
    <ProtoScreen
      title="Thông báo"
      right={<Text className="text-sm font-semibold text-brand-700 px-3">Đọc hết</Text>}
      background="bg-white"
    >
      {groups.map((group) => (
        <View key={group}>
          <Text className="text-xs font-bold text-muted uppercase mt-2 mb-2">{group}</Text>
          {NOTIFICATIONS.filter((item) => item.group === group).map((item) => (
            <Pressable
              key={item.id}
              onPress={() => go(item.target as PrototypeScreenId)}
              className={`flex-row p-3 rounded-2xl mb-2 ${item.unread ? 'bg-brand-50' : 'bg-white'}`}
            >
              <View className="w-10 h-10 rounded-full bg-white items-center justify-center border border-gray-100">
                <Bell size={18} color={colors.primary} />
              </View>
              <View className="flex-1 ml-3">
                <View className="flex-row justify-between">
                  <Text className="flex-1 text-[15px] font-semibold text-ink">{item.title}</Text>
                  <Text className="text-xs text-muted ml-2">{item.time}</Text>
                </View>
                <Text className="text-sm text-muted mt-0.5">{item.body}</Text>
              </View>
              {item.unread ? (
                <View className="w-2 h-2 rounded-full bg-brand-700 ml-2 mt-1.5" />
              ) : null}
            </Pressable>
          ))}
        </View>
      ))}
    </ProtoScreen>
  );
}
