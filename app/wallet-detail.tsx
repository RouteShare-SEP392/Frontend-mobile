import React from 'react';
import { View, Text } from 'react-native';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Card } from '@/components/ui/primitives';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function WalletDetailScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas px-5">
      <ScreenHeader title="Ví" />
      <View className="bg-primary mx-4 mt-4 rounded-2xl p-5 flex-row items-center justify-between">
        <View className="flex-1 mr-3">
          <Text className="text-xs font-semibold text-on-primary/80 uppercase tracking-wider">
            Ví RouteShare
          </Text>
          <Text className="text-lg font-bold text-on-primary mt-1">Sắp ra mắt</Text>
          <Text className="text-xs text-on-primary/80 mt-1">
            Thanh toán chuyến đi và nhận chi phí chia sẻ
          </Text>
        </View>
        <UberTileIcon name="wallet" size={52} />
      </View>
      <Card className="m-4">
        <Text className="text-base font-bold text-ink">Ví chưa khả dụng</Text>
        <Text className="text-sm text-muted mt-2">
          Hiện chưa có dữ liệu số dư hoặc giao dịch để hiển thị.
        </Text>
      </Card>
    </SafeAreaView>
  );
}
