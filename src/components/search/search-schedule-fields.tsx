import React from 'react';
import { View, Text, TouchableOpacity, Switch } from 'react-native';
import { Calendar, ChevronRight } from 'lucide-react-native';
import { ALL_DAYS } from '@/lib/format-days';
import { DayChip } from './day-chip';
import { colors } from '@/theme/colors';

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
  return (
    <View className="bg-canvas rounded-2xl px-4 py-3 mt-2.5">
      <View className="flex-row items-center">
        <Calendar size={18} color={colors.primary} />
        <TouchableOpacity
          onPress={onPressDate}
          className="ml-2.5 py-1"
          accessibilityRole="button"
          accessibilityLabel={`${isRecurring ? 'Ngày bắt đầu' : 'Ngày đi'}: ${dateLabel}`}
        >
          <Text className="text-[15px] font-bold text-ink">
            {isRecurring ? `Từ ${dateLabel}` : dateLabel}
          </Text>
        </TouchableOpacity>
        <Text className="text-[15px] font-bold text-gray-300 mx-1.5">·</Text>
        <TouchableOpacity
          onPress={onPressTime}
          className="py-1"
          accessibilityRole="button"
          accessibilityLabel={`Giờ đón: ${time}`}
        >
          <Text className="text-[15px] font-bold text-ink">{time}</Text>
        </TouchableOpacity>

        <View className="flex-1" />
        <Text className="text-sm text-muted mr-2">Định kỳ</Text>
        <Switch
          value={isRecurring}
          onValueChange={onToggleRecurring}
          trackColor={{ false: colors.border, true: colors.primaryBright }}
          thumbColor={colors.white}
          accessibilityLabel="Đi định kỳ"
        />
      </View>

      {isRecurring && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          <View className="flex-row justify-between">
            {ALL_DAYS.map((day) => (
              <DayChip
                key={day}
                day={day}
                selected={selectedDays.includes(day)}
                onToggle={onToggleDay}
              />
            ))}
          </View>

          <TouchableOpacity
            onPress={onPressEndDate}
            className="flex-row items-center mt-3 py-1"
            accessibilityRole="button"
            accessibilityLabel={`Đến ngày ${endDateLabel}`}
          >
            <Text className="text-sm text-muted">Đến ngày</Text>
            <Text className="text-sm font-bold text-ink ml-1.5">{endDateLabel}</Text>
            <Text className="text-xs text-brand-700 ml-1.5">({weeks} tuần)</Text>
            <View className="flex-1" />
            <ChevronRight size={16} color={colors.textSubtle} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
});
