import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon } from 'lucide-react-native';
import {
  calendarDayInHorizon,
  calendarDayKey,
  tripDayOptions,
  vietnamDayKey,
} from '@/lib/trip-calendar';

interface DatePickerModalProps {
  visible: boolean;
  selectedDate: Date;
  calendarViewDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (date: Date) => void;
  onClose: () => void;
  limitToTripHorizon?: boolean;
}

/**
 * Single-day picker for "Ngày đi" — a pure RN Modal + grid (same pattern as
 * DurationCalendarModal), unlike @react-native-community/datetimepicker this
 * has no native dependency, so it renders identically on web too.
 */
export const DatePickerModal = React.memo(function DatePickerModal({
  visible,
  selectedDate,
  calendarViewDate,
  onPrevMonth,
  onNextMonth,
  onSelectDay,
  onClose,
  limitToTripHorizon = false,
}: DatePickerModalProps) {
  // A RN <Modal visible={false}> still mounts and re-renders its subtree —
  // bail out before rebuilding the day grid so closed modals don't do work
  // on every unrelated re-render of the parent screen.
  if (!visible) return null;

  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();
  const monthLabel = `Tháng ${String(month + 1).padStart(2, '0')}, ${year}`;

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const startDayOffset = (firstDayOfMonth + 6) % 7; // Mon=0 ... Sun=6
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysCells: (Date | null)[] = [];
  for (let i = 0; i < startDayOffset; i++) daysCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) daysCells.push(new Date(year, month, d));

  const todayMs = new Date(new Date().setHours(0, 0, 0, 0)).getTime();
  const allowedDays = tripDayOptions();
  const currentMonth = `${year}-${String(month + 1).padStart(2, '0')}`;
  const prevDisabled = limitToTripHorizon && currentMonth <= vietnamDayKey().slice(0, 7);
  const nextDisabled = limitToTripHorizon && currentMonth >= allowedDays[7].key.slice(0, 7);
  const selectedMs = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate(),
  ).getTime();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-end">
        <TouchableOpacity activeOpacity={1} onPress={onClose} className="flex-1" />

        <View className="bg-white rounded-t-3xl p-5 pb-8 shadow-2xl max-h-[85%]">
          <View className="flex-row items-center justify-between pb-3 border-b border-gray-100 mb-3">
            <View className="flex-row items-center">
              <CalendarIcon size={18} color="#1F5C45" />
              <Text className="text-base font-bold text-ink ml-2">Chọn ngày khởi hành</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel="Đóng"
            >
              <X size={16} color="#5B6660" />
            </TouchableOpacity>
          </View>

          {limitToTripHorizon && (
            <Text className="text-xs text-muted mb-3">
              Chọn từ hôm nay đến {allowedDays[7].key.split('-').reverse().join('/')}
            </Text>
          )}
          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="flex-row items-center justify-between mb-3 px-2">
              <TouchableOpacity
                onPress={onPrevMonth}
                disabled={prevDisabled}
                accessibilityState={{ disabled: prevDisabled }}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center active:bg-gray-200"
                accessibilityRole="button"
                accessibilityLabel="Tháng trước"
              >
                <ChevronLeft size={16} color="#1A1F1C" />
              </TouchableOpacity>
              <Text className="text-sm font-bold text-ink">{monthLabel}</Text>
              <TouchableOpacity
                onPress={onNextMonth}
                disabled={nextDisabled}
                accessibilityState={{ disabled: nextDisabled }}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center active:bg-gray-200"
                accessibilityRole="button"
                accessibilityLabel="Tháng sau"
              >
                <ChevronRight size={16} color="#1A1F1C" />
              </TouchableOpacity>
            </View>

            <View className="flex-row justify-between mb-2 px-1">
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                <Text key={d} className="text-xs font-semibold text-muted w-9 text-center">
                  {d}
                </Text>
              ))}
            </View>

            <View className="flex-row flex-wrap">
              {daysCells.map((dateObj, idx) => {
                if (!dateObj) {
                  return <View key={`empty-${idx}`} className="w-[14.28%] h-10" />;
                }
                const cellMs = dateObj.getTime();
                const isPast = limitToTripHorizon
                  ? !calendarDayInHorizon(dateObj)
                  : cellMs < todayMs;
                const isSelected = cellMs === selectedMs;

                let cellStyle = 'w-[14.28%] h-10 items-center justify-center my-0.5';
                let textStyle = 'text-xs font-medium text-ink';
                if (isSelected && !isPast) {
                  cellStyle += ' bg-brand-700 rounded-full';
                  textStyle = 'text-xs font-bold text-white';
                } else if (isPast) {
                  textStyle = 'text-xs font-medium text-gray-300';
                }

                return (
                  <TouchableOpacity
                    key={dateObj.toISOString()}
                    onPress={() => !isPast && onSelectDay(dateObj)}
                    disabled={isPast}
                    className={cellStyle}
                    accessibilityRole="button"
                    accessibilityLabel={`Ngày ${dateObj.getDate()}`}
                    accessibilityHint={limitToTripHorizon ? calendarDayKey(dateObj) : undefined}
                    accessibilityState={{ disabled: isPast, selected: isSelected && !isPast }}
                  >
                    <Text className={textStyle}>{dateObj.getDate()}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});
