import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Repeat } from '@/components/ui/solid-icons';
import { FixedSchedule, formatScheduleRoute } from '@/stores/use-fixed-schedules-store';
import { formatDays } from '@/lib/format-days';
import { Icon } from '@/components/ui/icon';

interface Props {
  schedule: FixedSchedule;
  onSelect: (schedule: FixedSchedule) => void;
}

export const FixedScheduleRow = React.memo(function FixedScheduleRow({
  schedule,
  onSelect,
}: Props) {
  const handlePress = useCallback(() => onSelect(schedule), [onSelect, schedule]);
  const days = formatDays(schedule.days);
  const route = formatScheduleRoute(schedule);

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
