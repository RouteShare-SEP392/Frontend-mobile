import React, { useCallback } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Repeat } from 'lucide-react-native';
import { FixedSchedule } from '@/stores/use-fixed-schedules-store';
import { formatDays } from '@/lib/format-days';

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

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="flex-row items-center py-2.5 active:bg-gray-50"
      accessibilityRole="button"
      accessibilityLabel={`Dùng lịch ${schedule.title}, ${days}, ${schedule.time}`}
    >
      <Repeat size={16} color="#059669" />
      <Text className="flex-1 text-sm text-gray-800 ml-2.5" numberOfLines={1}>
        {schedule.title}
      </Text>
      <Text className="text-xs text-gray-400 ml-2">
        {days} · {schedule.time}
      </Text>
    </TouchableOpacity>
  );
});
