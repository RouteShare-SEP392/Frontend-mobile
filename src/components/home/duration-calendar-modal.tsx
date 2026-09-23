import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { ChevronLeft, ChevronRight, X, Calendar as CalendarIcon, Check } from 'lucide-react-native';
import { formatDateDMY } from '@/hooks/use-trip-search';

interface DurationCalendarModalProps {
  visible: boolean;
  startDate: Date;
  endDate: Date | null;
  calendarViewDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (date: Date) => void;
  onPresetRange: (months: number) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export const DurationCalendarModal = React.memo(function DurationCalendarModal({
  visible,
  startDate,
  endDate,
  calendarViewDate,
  onPrevMonth,
  onNextMonth,
  onSelectDay,
  onPresetRange,
  onConfirm,
  onClose,
}: DurationCalendarModalProps) {
  // A RN <Modal visible={false}> still mounts and re-renders its subtree —
  // bail out before rebuilding the day grid so closed modals don't do work
  // on every unrelated re-render of the parent screen.
  if (!visible) return null;

  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();
  const monthLabel = `Tháng ${String(month + 1).padStart(2, '0')}, ${year}`;

  // First day of month & total days
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday, 1 = Monday
  // Convert to Mon=0, Tue=1 ... Sun=6
  const startDayOffset = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysCells = [];
  for (let i = 0; i < startDayOffset; i++) {
    daysCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysCells.push(new Date(year, month, d));
  }

  const startMs = startDate
    ? new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime()
    : 0;
  const endMs = endDate
    ? new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()).getTime()
    : startMs;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/50 justify-end">
        <TouchableOpacity activeOpacity={1} onPress={onClose} className="flex-1" />

        <View className="bg-white rounded-t-3xl p-5 pb-8 shadow-2xl max-h-[85%]">
          {/* Top Bar */}
          <View className="flex-row items-center justify-between pb-3 border-b border-gray-100 mb-3">
            <View className="flex-row items-center">
              <CalendarIcon size={18} color="#059669" />
              <Text className="text-base font-bold text-gray-900 ml-2">
                Khoảng thời gian đi định kỳ
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
            >
              <X size={16} color="#4b5563" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Quick Presets */}
            <Text className="text-[11px] uppercase font-bold text-gray-400 tracking-wider mb-2">
              Chọn nhanh gói thời gian
            </Text>
            <View className="flex-row mb-4">
              {[
                { label: '1 tháng', months: 1 },
                { label: '2 tháng', months: 2 },
                { label: '3 tháng', months: 3 },
                { label: 'Học kỳ (4th)', months: 4 },
              ].map((preset) => (
                <TouchableOpacity
                  key={preset.label}
                  onPress={() => onPresetRange(preset.months)}
                  className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full mr-2"
                >
                  <Text className="text-xs font-bold text-emerald-800">{preset.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Current Range Card */}
            <View className="bg-gray-50 rounded-2xl p-3.5 border border-gray-200/80 mb-4 flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-[10px] uppercase font-bold text-gray-400">Từ ngày</Text>
                <Text className="text-sm font-bold text-gray-900 mt-0.5">
                  {formatDateDMY(startDate)}
                </Text>
              </View>

              <View className="w-4 h-[1px] bg-gray-300 mx-2" />

              <View className="flex-1">
                <Text className="text-[10px] uppercase font-bold text-gray-400">Đến ngày</Text>
                <Text className="text-sm font-bold text-gray-900 mt-0.5">
                  {endDate ? formatDateDMY(endDate) : 'Chọn ngày kết thúc'}
                </Text>
              </View>
            </View>

            {/* Month Navigation */}
            <View className="flex-row items-center justify-between mb-3 px-2">
              <TouchableOpacity
                onPress={onPrevMonth}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center active:bg-gray-200"
              >
                <ChevronLeft size={16} color="#374151" />
              </TouchableOpacity>
              <Text className="text-sm font-bold text-gray-900">{monthLabel}</Text>
              <TouchableOpacity
                onPress={onNextMonth}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center active:bg-gray-200"
              >
                <ChevronRight size={16} color="#374151" />
              </TouchableOpacity>
            </View>

            {/* Weekday Labels */}
            <View className="flex-row justify-between mb-2 px-1">
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                <Text key={d} className="text-xs font-semibold text-gray-400 w-9 text-center">
                  {d}
                </Text>
              ))}
            </View>

            {/* Calendar Grid */}
            <View className="flex-row flex-wrap">
              {daysCells.map((dateObj, idx) => {
                if (!dateObj) {
                  return <View key={`empty-${idx}`} className="w-[14.28%] h-10" />;
                }
                const cellMs = new Date(
                  dateObj.getFullYear(),
                  dateObj.getMonth(),
                  dateObj.getDate(),
                ).getTime();
                const isStart = cellMs === startMs;
                const isEnd = cellMs === endMs;
                const inRange = cellMs >= startMs && cellMs <= endMs;

                let cellStyle = 'w-[14.28%] h-10 items-center justify-center my-0.5';
                let textStyle = 'text-xs font-medium text-gray-800';

                if (isStart || isEnd) {
                  cellStyle += ' bg-emerald-600 rounded-full';
                  textStyle = 'text-xs font-bold text-white';
                } else if (inRange) {
                  cellStyle += ' bg-emerald-100';
                  textStyle = 'text-xs font-semibold text-emerald-900';
                }

                return (
                  <TouchableOpacity
                    key={dateObj.toISOString()}
                    onPress={() => onSelectDay(dateObj)}
                    className={cellStyle}
                  >
                    <Text className={textStyle}>{dateObj.getDate()}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Confirm Button */}
          <TouchableOpacity
            onPress={onConfirm}
            activeOpacity={0.8}
            className="mt-4 bg-emerald-600 py-3.5 rounded-2xl items-center justify-center shadow-md shadow-emerald-600/20 flex-row"
          >
            <Check size={18} color="#ffffff" className="mr-1.5" />
            <Text className="text-white font-bold text-sm">Xác nhận khoảng thời gian</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
});
