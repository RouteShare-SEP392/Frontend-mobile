import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon } from 'lucide-react-native';

interface DatePickerModalProps {
  visible: boolean;
  selectedDate: Date;
  calendarViewDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (date: Date) => void;
  onClose: () => void;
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
              <CalendarIcon size={18} color="#059669" />
              <Text className="text-base font-bold text-gray-900 ml-2">Chọn ngày khởi hành</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
              accessibilityRole="button"
              accessibilityLabel="Đóng"
            >
              <X size={16} color="#4b5563" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="flex-row items-center justify-between mb-3 px-2">
              <TouchableOpacity
                onPress={onPrevMonth}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center active:bg-gray-200"
                accessibilityRole="button"
                accessibilityLabel="Tháng trước"
              >
                <ChevronLeft size={16} color="#374151" />
              </TouchableOpacity>
              <Text className="text-sm font-bold text-gray-900">{monthLabel}</Text>
              <TouchableOpacity
                onPress={onNextMonth}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center active:bg-gray-200"
                accessibilityRole="button"
                accessibilityLabel="Tháng sau"
              >
                <ChevronRight size={16} color="#374151" />
              </TouchableOpacity>
            </View>

            <View className="flex-row justify-between mb-2 px-1">
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                <Text key={d} className="text-xs font-semibold text-gray-400 w-9 text-center">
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
                const isPast = cellMs < todayMs;
                const isSelected = cellMs === selectedMs;

                let cellStyle = 'w-[14.28%] h-10 items-center justify-center my-0.5';
                let textStyle = 'text-xs font-medium text-gray-800';
                if (isSelected) {
                  cellStyle += ' bg-emerald-600 rounded-full';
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
