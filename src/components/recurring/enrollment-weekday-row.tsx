import { Text, View } from 'react-native';
import { recurringWeekdays } from '@/lib/recurring-enrollment-labels';

/** Monday-first week, using the API's 0 = Sunday … 6 = Saturday indexes. */
const WEEK = [1, 2, 3, 4, 5, 6, 0] as const;

/**
 * One read-only row for the whole week: filled = the passenger's days, outlined = other days the
 * driver runs, faded = days with no trip. Shows both schedules at a glance without looking tappable.
 */
export function EnrollmentWeekdayRow({
  selected,
  driverDays,
}: {
  selected: readonly number[];
  /** Undefined while the driver's template is loading; then only the passenger's days stand out. */
  driverDays?: readonly number[];
}) {
  return (
    <View className="gap-2">
      <View
        className="flex-row flex-wrap justify-between gap-1"
        accessible
        accessibilityLabel={`Bạn đi: ${WEEK.filter((d) => selected.includes(d))
          .map((d) => recurringWeekdays[d])
          .join(', ')}`}
      >
        {WEEK.map((day) => {
          const mine = selected.includes(day);
          const runs = driverDays?.includes(day) ?? false;
          return (
            <View
              key={day}
              className={`h-9 w-9 items-center justify-center rounded-full ${
                mine
                  ? 'bg-primary'
                  : runs
                    ? 'border border-primary-border bg-surface'
                    : 'bg-surface-muted'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  mine ? 'text-on-primary' : runs ? 'text-primary' : 'text-subtle'
                }`}
              >
                {recurringWeekdays[day]}
              </Text>
            </View>
          );
        })}
      </View>
      {driverDays && (
        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
          <View className="flex-row items-center gap-1.5">
            <View className="h-2.5 w-2.5 rounded-full bg-primary" />
            <Text className="text-xs text-muted">Bạn đi</Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="h-2.5 w-2.5 rounded-full border border-primary-border" />
            <Text className="text-xs text-muted">Tài xế có chạy</Text>
          </View>
        </View>
      )}
    </View>
  );
}
