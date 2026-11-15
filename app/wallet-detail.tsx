import React from 'react';
import { View, Text } from 'react-native';
import { ScreenHeader } from '@/components/ui/screen-header';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WalletDetailScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScreenHeader title="Ví" />
      <View className="bg-primary mx-4 mt-4 rounded-2xl p-5 flex-row items-center justify-between">
        <Text className="text-lg font-bold text-on-primary">Sắp ra mắt</Text>
        <UberTileIcon name="wallet" size={52} />
      </View>
    </SafeAreaView>
  );
}
