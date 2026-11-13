import React from 'react';
import { View, Text } from 'react-native';
import { FixedSchedule } from '@/stores/use-fixed-schedules-store';
import { FixedScheduleRow } from '@/components/search/fixed-schedule-row';

interface Props {
  schedules: FixedSchedule[];
  onSelect: (schedule: FixedSchedule) => void;
}

/** "Tuyến bạn hay đi" — fixed schedules with a saved route; one tap opens a prefilled search. */
export const HomeFrequentRoutes = React.memo(function HomeFrequentRoutes({
  schedules,
  onSelect,
}: Props) {
  if (schedules.length === 0) return null;

  return (
    <View className="mx-5 mt-4 bg-surface rounded-2xl px-4 py-3 border border-neutral-100">
      <Text className="text-xs uppercase font-bold text-muted tracking-wider mb-0.5">
        Tuyến bạn hay đi
      </Text>
      {schedules.map((schedule) => (
        <FixedScheduleRow key={schedule.id} schedule={schedule} onSelect={onSelect} />
      ))}
    </View>
  );
});
