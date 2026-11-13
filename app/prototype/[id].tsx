import React from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { isPrototypeScreenId } from '@/prototype/navigation';
import { PROTOTYPE_REGISTRY } from '@/prototype/registry';
import { ProtoScreen } from '@/prototype/kit/layout';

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
  return <Screen />;
}
