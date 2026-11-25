import React from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Search } from '@/components/ui/solid-icons';
import { UberTileIcon } from '@/components/ui/uber-tile-icon';

export function UpcomingTripEmpty({ onSearch }: { onSearch: () => void }) {
  const { width, fontScale } = useWindowDimensions();

  return (
    <View className="mx-5 mt-2.5 rounded-3xl border border-primary-border/50 bg-selection-soft p-4">
      <View className="flex-row items-center gap-3">
        <View className="flex-1 min-w-0">
          <Text className="text-sm font-bold text-ink">Bạn chưa có chuyến nào sắp tới</Text>
          <Text className="mt-1 text-xs leading-4 text-muted">
            Tìm chuyến đi chung phù hợp với lịch trình của bạn ngay.
          </Text>
        </View>
        {width / fontScale >= 350 && (
          <View
            className="h-16 w-16 items-center justify-center rounded-full bg-primary-soft"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <UberTileIcon name="car-empty" size={50} fit />
          </View>
        )}
      </View>
      <Button leftIcon={Search} onPress={onSearch} variant="secondary" className="mt-2 self-start">
        Tìm chuyến ngay
      </Button>
    </View>
  );
}
