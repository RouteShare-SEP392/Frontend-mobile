import { formatVietnamDisplayDate, calendarDayKey } from '@/lib/trip-calendar';
import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { Calendar, Clock } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { DatePickerModal } from '@/components/home/date-picker-modal';
import { TimePickerModal } from '@/components/home/time-picker-modal';
import { colors } from '@/theme/colors';
interface Props {
  date: Date;
  time: string;
  onDate: (date: Date) => void;
  onTime: (time: string) => void;
  disabled?: boolean;
  recurring?: boolean;
}
export function PublishDepartureFields({
  date,
  time,
  onDate,
  onTime,
  disabled,
  recurring = false,
}: Props) {
  const [dateOpen, setDateOpen] = useState(false),
    [timeOpen, setTimeOpen] = useState(false),
    [calendar, setCalendar] = useState(date);
  return (
    <View cssInterop={false} style={recurring ? styles.compactRow : styles.card}>
      <Text cssInterop={false} style={recurring ? styles.title : styles.hint}>
        {recurring ? 'Giờ xuất phát' : 'Ngày và giờ xuất phát từ điểm A'}
      </Text>
      <View cssInterop={false} style={styles.row}>
        {!recurring && (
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
            <Icon icon={Calendar} size="md" tone="primary" />
            <Text cssInterop={false}>{formatVietnamDisplayDate(calendarDayKey(date))}</Text>
          </Pressable>
        )}
        <Pressable
          cssInterop={false}
          disabled={disabled}
          accessibilityLabel="Chọn giờ khởi hành"
          onPress={() => setTimeOpen(true)}
          style={[styles.control, recurring && styles.timeControl]}
        >
          <Icon icon={Clock} size="md" tone="primary" />
          <Text cssInterop={false} style={styles.time}>
            {time}
          </Text>
          {recurring && <Icon icon={ChevronDown} size="xs" tone="muted" />}
        </Pressable>
      </View>
      {!recurring && (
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
      )}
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
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  title: { fontSize: 14, color: colors.text, fontWeight: '600' },
  time: { fontSize: 15, color: colors.text, fontWeight: '600' },
  timeControl: { flex: 0, minWidth: 112, paddingHorizontal: 12, gap: 8 },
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
