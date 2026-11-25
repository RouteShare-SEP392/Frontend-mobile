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
    <View className="mx-5 mt-5 gap-2.5">
      <Text className="text-lg font-bold text-ink">Tuyến bạn hay đi</Text>
      <View className="gap-2">
        {schedules.map((schedule) => (
          <FixedScheduleRow
            key={schedule.id}
            schedule={schedule}
            onSelect={onSelect}
            variant="home"
          />
        ))}
      </View>
    </View>
  );
});
