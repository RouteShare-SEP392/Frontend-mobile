import React from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { isPrototypeScreenId } from '@/prototype/navigation';
import { PROTOTYPE_REGISTRY } from '@/prototype/registry';
import { ProtoScreen } from '@/prototype/kit/layout';
import { ProtoTabBar, TAB_ROOTS } from '@/prototype/kit/tab-bar';

export default function PrototypeScreenRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = id && isPrototypeScreenId(id) ? PROTOTYPE_REGISTRY[id] : undefined;

  if (!entry) {
    return (
      <ProtoScreen title="Không tìm thấy màn hình">
        <View className="items-center py-16">
          <Text className="text-sm text-muted">Mã màn hình “{id}” không có trong danh mục.</Text>
        </View>
      </ProtoScreen>
    );
  }

  const Screen = entry.component;
  const tab = isPrototypeScreenId(id) ? TAB_ROOTS[id] : undefined;
  if (!tab) return <Screen />;

  // Tab roots get the bottom tab bar, like screens under app/(tabs) in the real app.
  return (
    <View className="flex-1 bg-surface">
      <View className="flex-1">
        <Screen />
      </View>
      <ProtoTabBar active={tab} />
    </View>
  );
}
