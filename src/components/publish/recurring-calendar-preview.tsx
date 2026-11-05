import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { recurringCalendar } from '@/lib/recurring-calendar';
import { Info } from 'lucide-react-native';
import { colors } from '@/theme/colors';

export function RecurringCalendarPreview({ weekdays, time }: { weekdays: number[]; time: string }) {
  const calendar = recurringCalendar(weekdays, time);
  const date = (key: string) => `${key.slice(8, 10)}/${key.slice(5, 7)}`;
  return (
    <View cssInterop={false} style={styles.root}>
      <Text cssInterop={false} style={styles.heading}>
        Đợt đăng {date(calendar.start)} – {date(calendar.end)} · {calendar.dates.length} chuyến
      </Text>
      {calendar.dates.length ? (
        <View cssInterop={false} style={styles.dates}>
          {calendar.dates.map((day) => (
            <View cssInterop={false} key={day.key} style={styles.date}>
              <Text cssInterop={false} style={styles.day}>
                {day.weekday === 0 ? 'CN' : `T${day.weekday + 1}`} · {date(day.key)}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text cssInterop={false} style={styles.hint}>
          Chọn ít nhất một ngày để tiếp tục.
        </Text>
      )}
      <View cssInterop={false} style={styles.notice}>
        <Info size={16} color={colors.textSecondary} />
        <Text cssInterop={false} style={[styles.hint, styles.noticeBody]}>
          Đợt này bắt đầu từ ngày mai. Bạn sẽ kiểm tra lịch trước khi đăng.
        </Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  root: {
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingTop: 12,
  },
  heading: { fontSize: 12, fontWeight: '600', color: colors.text },
  dates: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  date: {
    borderRadius: 8,
    backgroundColor: colors.canvas,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  noticeBody: { flex: 1 },
  day: { fontSize: 12, color: colors.text, fontWeight: '600' },
  hint: { fontSize: 12, lineHeight: 17, color: colors.textSecondary },
});
