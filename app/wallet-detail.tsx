import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/screen-header';

export default function WalletDetailScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Ví" />
      <View className="bg-white rounded-2xl p-5 m-4 gap-2 border border-gray-100">
        <Text className="text-base font-bold text-ink">Ví chưa khả dụng</Text>
        <Text className="text-sm text-muted">
          Hiện chưa có dữ liệu số dư hoặc giao dịch để hiển thị.
        </Text>
      </View>
    </SafeAreaView>
  );
}
