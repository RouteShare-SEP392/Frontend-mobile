import React from 'react';
import { View, Text, Pressable, Switch } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Calendar } from '@/components/ui/solid-icons';
import { ALL_DAYS } from '@/lib/format-days';
import { TimePickerTrigger } from '@/components/home/time-picker-modal';
import { DayChip } from './day-chip';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/icon';

interface Props {
  dateLabel: string;
  time: string;
  isRecurring: boolean;
  onToggleRecurring: (value: boolean) => void;
  onPressDate: () => void;
  onPressTime: () => void;
  selectedDays: string[];
  onToggleDay: (day: string) => void;
  endDateLabel: string;
  weeks: number;
  onPressEndDate: () => void;
}

/** "Ngày đi · Giờ" row with the "Định kỳ" switch; switching it on reveals weekdays + end date. */
export const SearchScheduleFields = React.memo(function SearchScheduleFields({
  dateLabel,
  time,
  isRecurring,
  onToggleRecurring,
  onPressDate,
  onPressTime,
  selectedDays,
  onToggleDay,
  endDateLabel,
  weeks,
  onPressEndDate,
}: Props) {
  const shortDateLabel = dateLabel.replace(/\s+\d{4}$/, '');

  return (
    <View className="bg-surface rounded-2xl border border-neutral-200 px-4 py-3 mt-3">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Pressable
          onPress={onPressDate}
          className="max-w-full min-h-11 flex-row items-center gap-2"
          accessibilityRole="button"
          accessibilityLabel={`${isRecurring ? 'Ngày bắt đầu' : 'Ngày đi'}: ${dateLabel}`}
        >
          <Icon icon={Calendar} size="md" tone="primary" />
          <Text className="shrink text-[15px] font-bold text-ink">
            {isRecurring ? `Từ ${shortDateLabel}` : shortDateLabel}
          </Text>
        </Pressable>
        <TimePickerTrigger value={time} label={`Giờ đón: ${time}`} onPress={onPressTime} />
      </View>
      <View className="mt-2 pt-2 border-t border-neutral-200 min-h-11 flex-row items-center justify-between">
        <Text className="shrink text-sm text-ink mr-2">Định kỳ</Text>
        <Switch
          value={isRecurring}
          onValueChange={onToggleRecurring}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.white}
          accessibilityLabel="Đi định kỳ"
        />
      </View>

      {isRecurring && (
        <View className="mt-3 pt-3 border-t border-neutral-200">
          <View className="flex-row flex-wrap justify-between gap-1">
            {ALL_DAYS.map((day) => (
              <DayChip
                key={day}
                day={day}
                selected={selectedDays.includes(day)}
                onToggle={onToggleDay}
              />
            ))}
          </View>

          <Pressable
            onPress={onPressEndDate}
            className="flex-row items-center mt-3 py-1"
            accessibilityRole="button"
            accessibilityLabel={`Đến ngày ${endDateLabel}`}
          >
            <Text className="text-sm text-muted">Đến ngày</Text>
            <Text className="text-sm font-bold text-ink ml-1.5">{endDateLabel}</Text>
            <Text className="text-xs text-primary ml-1.5">({weeks} tuần)</Text>
            <View className="flex-1" />
            <Icon icon={ChevronRight} size="sm" tone="subtle" />
          </Pressable>
        </View>
      )}
    </View>
  );
});
