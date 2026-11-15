import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Share2 } from '@/components/ui/solid-icons';
import { formatTimeWithDay } from '@/lib/format-date';

interface PublishedTripHeaderProps {
  tripId?: string;
  departureTime?: string;
  isDriver: boolean;
  onBack: () => void;
  onShare?: () => void;
}

export function PublishedTripHeader({
  tripId,
  departureTime,
  isDriver,
  onBack,
  onShare,
}: PublishedTripHeaderProps) {
  return (
    <SafeAreaView edges={['top']} className="absolute top-0 left-0 right-0 z-10">
      <View className="mx-4 mt-2 px-2.5 py-2 flex-row items-center justify-between rounded-2xl bg-surface/95 border border-neutral-100 shadow-md">
        <View className="flex-row items-center flex-1 mr-2">
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            className="w-11 h-11 rounded-full bg-surface-muted items-center justify-center mr-2.5 active:bg-neutral-200"
          >
            <Icon icon={ChevronLeft} size="md" tone="ink" />
          </Pressable>

          <View className="flex-1">
            <Text className="text-sm font-bold text-ink" numberOfLines={1}>
              {isDriver ? 'Chuyến đi của bạn' : 'Chi tiết chuyến đi'}
            </Text>
            {tripId && departureTime ? (
              <Text className="text-[11px] text-muted">
                #{`RS-${tripId.slice(0, 6).toUpperCase()}`} · {formatTimeWithDay(departureTime)}
              </Text>
            ) : null}
          </View>
        </View>

        {onShare ? (
          <Pressable
            onPress={onShare}
            accessibilityRole="button"
            accessibilityLabel="Chia sẻ chuyến đi"
            className="w-11 h-11 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
          >
            <Icon icon={Share2} size="sm" tone="muted" />
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
