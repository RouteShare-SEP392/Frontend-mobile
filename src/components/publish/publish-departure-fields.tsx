import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Calendar, Clock } from 'lucide-react-native';
import { DatePickerModal } from '@/components/home/date-picker-modal';
import { TimePickerModal } from '@/components/home/time-picker-modal';
import { colors } from '@/theme/colors';
interface Props {
  date: Date;
  time: string;
  onDate: (date: Date) => void;
  onTime: (time: string) => void;
  disabled?: boolean;
}
export function PublishDepartureFields({ date, time, onDate, onTime, disabled }: Props) {
  const [dateOpen, setDateOpen] = useState(false),
    [timeOpen, setTimeOpen] = useState(false),
    [calendar, setCalendar] = useState(date);
  return (
    <View cssInterop={false} style={styles.card}>
      <Text cssInterop={false} style={styles.hint}>
        Ngày và giờ xuất phát từ điểm A
      </Text>
      <View cssInterop={false} style={styles.row}>
        <Pressable
          cssInterop={false}
          disabled={disabled}
          accessibilityLabel="Chọn ngày khởi hành"
          onPress={() => {
            setCalendar(date);
            setDateOpen(true);
          }}
          style={styles.control}
        >
          <Calendar size={18} color={colors.primary} />
          <Text cssInterop={false}>{date.toLocaleDateString('vi-VN')}</Text>
        </Pressable>
        <Pressable
          cssInterop={false}
          disabled={disabled}
          accessibilityLabel="Chọn giờ khởi hành"
          onPress={() => setTimeOpen(true)}
          style={styles.control}
        >
          <Clock size={18} color={colors.primary} />
          <Text cssInterop={false}>{time}</Text>
        </Pressable>
      </View>
      <DatePickerModal
        limitToTripHorizon
        visible={dateOpen}
        selectedDate={date}
        calendarViewDate={calendar}
        onPrevMonth={() => setCalendar((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
        onNextMonth={() => setCalendar((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
        onSelectDay={(day) => {
          onDate(day);
          setDateOpen(false);
        }}
        onClose={() => setDateOpen(false)}
      />
      <TimePickerModal
        visible={timeOpen}
        value={time}
        onConfirm={(value) => {
          onTime(value);
          setTimeOpen(false);
        }}
        onClose={() => setTimeOpen(false)}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  card: { padding: 12, gap: 10, borderRadius: 12, backgroundColor: colors.surfaceMuted },
  row: { flexDirection: 'row', gap: 10 },
  control: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hint: { color: colors.textSecondary, fontSize: 12 },
});
