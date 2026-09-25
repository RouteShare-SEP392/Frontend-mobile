import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Repeat } from 'lucide-react-native';
import { FixedSchedule, formatScheduleRoute } from '@/stores/use-fixed-schedules-store';
import { formatDays } from '@/lib/format-days';
import { colors } from '@/theme/colors';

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
    <TouchableOpacity
      onPress={handlePress}
      className="flex-row items-center py-2.5 active:bg-canvas"
      accessibilityRole="button"
      accessibilityLabel={`Dùng lịch ${schedule.title}, ${days}, ${schedule.time}`}
    >
      <Repeat size={16} color={colors.primary} />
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
    </TouchableOpacity>
  );
});
