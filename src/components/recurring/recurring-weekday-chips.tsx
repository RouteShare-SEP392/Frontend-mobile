import { Text, View } from 'react-native';
import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';

export function RecurringWeekdayChips({ weekdays }: { weekdays: readonly number[] }) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {weekdays.map((day) => (
        <View
          key={day}
          className="min-h-8 items-center justify-center rounded-full bg-indigo-50 px-2"
          style={{ minWidth: 36, flexGrow: 1, flexBasis: 36, maxWidth: 96 }}
        >
          <Text className="font-semibold text-indigo-700">{recurringWeekdays[day]}</Text>
        </View>
      ))}
    </View>
  );
}
