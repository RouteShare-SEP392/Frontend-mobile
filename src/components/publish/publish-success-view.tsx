import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Car, CircleCheck, Clock } from '@/components/ui/solid-icons';

interface PublishSuccessViewProps {
  originLabel?: string;
  destinationLabel?: string;
  departureTimeStr: string;
  departureDate: Date;
  plateNumber?: string;
  onViewMyTrips: () => void;
  onReset: () => void;
}

export function PublishSuccessView({
  originLabel,
  destinationLabel,
  departureTimeStr,
  departureDate,
  plateNumber,
  onViewMyTrips,
  onReset,
}: PublishSuccessViewProps) {
  return (
    <SafeAreaView className="flex-1 bg-canvas items-center justify-center px-5">
      <View className="bg-surface rounded-3xl p-6 items-center border border-border shadow-md w-full max-w-sm">
        <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center mb-3">
          <Icon icon={CircleCheck} size="xl" tone="primary" />
        </View>
        <Text className="text-xl font-bold text-ink text-center">Đăng chuyến thành công!</Text>
        <Text className="text-xs text-muted text-center mt-1 leading-5">
          Lộ trình của bạn đã được xuất bản lên RouteShare. Hành khách có thể tìm thấy và gửi yêu
          cầu ghép xe.
        </Text>

        <View className="w-full bg-surface-muted rounded-2xl p-4 my-4 border border-border">
          <View className="flex-row items-center mb-2">
            <View className="w-2.5 h-2.5 rounded-full bg-primary mr-2" />
            <Text className="text-xs text-ink font-semibold flex-1" numberOfLines={1}>
              {originLabel}
            </Text>
          </View>
          <View className="flex-row items-center mb-3">
            <View className="w-2.5 h-2.5 rounded-sm bg-accent border border-brand-900 mr-2" />
            <Text className="text-xs text-ink font-semibold flex-1" numberOfLines={1}>
              {destinationLabel}
            </Text>
          </View>

          <View className="h-[1px] bg-border my-2" />

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Icon icon={Clock} size="xs" tone="muted" />
              <Text className="text-[11px] text-muted ml-1 font-medium">
                {departureTimeStr} - {departureDate.toLocaleDateString('vi-VN')}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Icon icon={Car} size="xs" tone="muted" />
              <Text className="text-[11px] text-muted ml-1 font-medium">{plateNumber}</Text>
            </View>
          </View>
        </View>

        <Button size="lg" fullWidth onPress={onViewMyTrips}>
          Xem chuyến đi của tôi
        </Button>

        <Button variant="outline" fullWidth className="mt-2.5" onPress={onReset}>
          Đăng thêm chuyến khác
        </Button>
      </View>
    </SafeAreaView>
  );
}
