import React from 'react';
import { View, Text, Pressable, Modal, ScrollView } from 'react-native';
import { ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { Calendar as CalendarIcon } from '@/components/ui/solid-icons';
import {
  calendarDayInHorizon,
  calendarDayKey,
  tripDayOptions,
  vietnamDayKey,
  formatVietnamDisplayDate,
} from '@/lib/trip-calendar';
import { Icon } from '@/components/ui/icon';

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
      <View className="flex-1 bg-ink/50 justify-end">
        <Pressable onPress={onClose} className="flex-1" />

        <View className="bg-surface rounded-t-3xl p-5 pb-8 shadow-2xl max-h-[85%]">
          <View className="flex-row items-center justify-between pb-3 border-b border-neutral-100 mb-3">
            <View className="flex-row items-center">
              <Icon icon={CalendarIcon} size="md" tone="primary" />
              <Text className="text-base font-bold text-ink ml-2">Chọn ngày khởi hành</Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
              accessibilityRole="button"
              accessibilityLabel="Đóng"
            >
              <Icon icon={X} size="sm" tone="muted" />
            </Pressable>
          </View>

          {limitToTripHorizon && (
            <Text className="text-xs text-muted mb-3">
              Chọn từ hôm nay đến {formatVietnamDisplayDate(allowedDays[7].key)}
            </Text>
          )}
          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="flex-row items-center justify-between mb-3 px-2">
              <Pressable
                onPress={onPrevMonth}
                disabled={prevDisabled}
                accessibilityState={{ disabled: prevDisabled }}
                className="w-8 h-8 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
                accessibilityRole="button"
                accessibilityLabel="Tháng trước"
              >
                <Icon icon={ChevronLeft} size="sm" tone="ink" />
              </Pressable>
              <Text className="text-sm font-bold text-ink">{monthLabel}</Text>
              <Pressable
                onPress={onNextMonth}
                disabled={nextDisabled}
                accessibilityState={{ disabled: nextDisabled }}
                className="w-8 h-8 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
                accessibilityRole="button"
                accessibilityLabel="Tháng sau"
              >
                <Icon icon={ChevronRight} size="sm" tone="ink" />
              </Pressable>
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
                  cellStyle += ' bg-primary rounded-full';
                  textStyle = 'text-xs font-bold text-on-primary';
                } else if (isPast) {
                  textStyle = 'text-xs font-medium text-neutral-300';
                }

                return (
                  <Pressable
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
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
});
