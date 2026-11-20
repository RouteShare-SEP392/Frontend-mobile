import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { recurringCalendar } from '@/lib/recurring-calendar';
import { Info } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme/colors';

export function RecurringCalendarPreview({
  weekdays,
  time,
  minLeadMinutes,
}: {
  weekdays: number[];
  time: string;
  minLeadMinutes: number;
}) {
  const [calendarNow] = useState(Date.now);
  const calendar = recurringCalendar(weekdays, time, calendarNow, minLeadMinutes);
  const date = formatVietnamDisplayDate;
  return (
    <View cssInterop={false} style={styles.root}>
      <Text cssInterop={false} style={styles.heading}>
        Lần chạy sắp tới · {calendar.dates.length} chuyến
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
        <Icon icon={Info} size="sm" tone="muted" />
        <Text cssInterop={false} style={[styles.hint, styles.noticeBody]}>
          Mỗi thứ lấy một lần chạy gần nhất. Giờ hôm nay đã qua hoặc quá sát sẽ lấy tuần sau.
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
