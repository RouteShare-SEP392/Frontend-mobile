import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { ArrowRight, ChevronRight } from 'lucide-react-native';
import { Repeat } from '@/components/ui/solid-icons';
import { FixedSchedule, formatScheduleRoute } from '@/stores/use-fixed-schedules-store';
import { formatDays } from '@/lib/format-days';
import { Icon } from '@/components/ui/icon';

interface Props {
  schedule: FixedSchedule;
  onSelect: (schedule: FixedSchedule) => void;
  variant?: 'default' | 'home';
}

function compactPlaceName(label: string) {
  return label.split(',', 1)[0].trim() || label;
}

export const FixedScheduleRow = React.memo(function FixedScheduleRow({
  schedule,
  onSelect,
  variant = 'default',
}: Props) {
  const handlePress = useCallback(() => onSelect(schedule), [onSelect, schedule]);
  const days = formatDays(schedule.days);
  const route = formatScheduleRoute(schedule);

  if (variant === 'home') {
    const origin = schedule.origin?.label;
    const destination = schedule.destination?.label;
    const shortOrigin = origin && compactPlaceName(origin);
    const shortDestination = destination && compactPlaceName(destination);
    const useShortNames = shortOrigin !== shortDestination;

    return (
      <Pressable
        onPress={handlePress}
        className="min-h-11 flex-row items-center gap-2.5 rounded-2xl border border-border bg-surface p-3 active:bg-selection-soft"
        accessibilityRole="button"
        accessibilityLabel={`Dùng lịch ${schedule.title}, ${days}, ${schedule.time}${route ? `, ${route}` : ''}`}
      >
        <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary-soft">
          <Icon icon={Repeat} size="sm" tone="primary" />
        </View>
        <View className="min-w-0 flex-1">
          <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
            <Text className="shrink text-sm font-semibold text-ink">{schedule.title}</Text>
            <Text className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary">
              {schedule.time}
            </Text>
          </View>
          <Text className="mt-1 text-xs text-muted">{days}</Text>
          {origin && destination ? (
            <View className="mt-0.5 flex-row items-center gap-1">
              <Text
                className="min-w-0 shrink text-xs text-muted"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {useShortNames ? shortOrigin : origin}
              </Text>
              <View className="shrink-0">
                <Icon icon={ArrowRight} size="xs" tone="muted" />
              </View>
              <Text
                className="min-w-0 shrink text-xs text-muted"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {useShortNames ? shortDestination : destination}
              </Text>
            </View>
          ) : null}
        </View>
        <Icon icon={ChevronRight} size="sm" tone="primary" />
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      className="flex-row items-center py-2.5 active:bg-surface-muted"
      accessibilityRole="button"
      accessibilityLabel={`Dùng lịch ${schedule.title}, ${days}, ${schedule.time}`}
    >
      <Icon icon={Repeat} size="sm" tone="primary" />
      <View className="flex-1 ml-2.5">
        <Text className="text-sm text-ink" numberOfLines={1}>
          {schedule.title}
        </Text>
        {route && (
          <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
            {route}
          </Text>
        )}
      </View>
      <Text className="text-xs text-muted ml-2">
        {days} · {schedule.time}
      </Text>
    </Pressable>
  );
});
