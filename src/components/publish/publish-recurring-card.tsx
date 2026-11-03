import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { DayChip } from '@/components/search/day-chip';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { ALL_DAYS } from '@/lib/format-days';
import { recurringDayLabel } from '@/lib/recurring-trips';
import { colors } from '@/theme/colors';

export function PublishRecurringCard({ wizard: w }: { wizard: ReturnType<typeof usePublishTrip> }) {
  const r = w.recurrence;
  return (
    <View cssInterop={false} style={styles.card}>
      <View cssInterop={false} style={styles.row}>
        <View cssInterop={false} style={styles.flex}>
          <Text cssInterop={false} style={styles.title}>
            Lặp lại hàng tuần
          </Text>
          <Text cssInterop={false} style={styles.hint}>
            Tạo sẵn các chuyến riêng lẻ trong 7 ngày tới, từ ngày mai.
          </Text>
        </View>
        <Switch
          disabled={w.isSubmitting}
          value={r.enabled}
          onValueChange={r.setEnabled}
          accessibilityLabel="Lặp lại hàng tuần"
        />
      </View>
      {r.enabled && (
        <>
          <View cssInterop={false} style={styles.days}>
            {ALL_DAYS.map((day) => (
              <DayChip key={day} day={day} selected={r.days.includes(day)} onToggle={r.toggleDay} />
            ))}
          </View>
          {r.occurrences.map((o) => {
            const skipped = o.conflict && !r.unresolved.includes(o);
            return (
              <View key={o.dayKey} cssInterop={false} style={styles.dateRow}>
                <Text cssInterop={false} style={styles.date}>
                  {recurringDayLabel(o.dayKey)} · {w.departureTimeStr}
                </Text>
                <Text cssInterop={false} style={o.conflict ? styles.conflict : styles.ok}>
                  {skipped ? 'Bỏ qua' : o.conflict ? 'Trùng chuyến' : 'Sẽ tạo'}
                </Text>
              </View>
            );
          })}
          {r.blockReason && (
            <Text accessibilityRole="alert" cssInterop={false} style={styles.error}>
              {r.blockReason}
            </Text>
          )}
          {r.checkFailed && (
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              onPress={r.retryCheck}
              style={styles.action}
            >
              <Text cssInterop={false} style={styles.link}>
                Thử kiểm tra lại
              </Text>
            </Pressable>
          )}
          {r.unresolved.length > 0 && r.planned.length > 0 && (
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              onPress={r.skipConflicts}
              style={styles.action}
            >
              <Text cssInterop={false} style={styles.link}>
                Bỏ qua các ngày trùng
              </Text>
            </Pressable>
          )}
          {r.conflicts.length > 0 && (
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              onPress={() => w.setCurrentStep(2)}
              style={styles.action}
            >
              <Text cssInterop={false} style={styles.link}>
                Đổi giờ khởi hành
              </Text>
            </Pressable>
          )}
          <Text cssInterop={false} style={styles.hint}>
            Bản mô phỏng: các chuyến trong chuỗi chưa hiện với hành khách và chưa có trong Chuyến
            của tôi.
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 12,
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1, gap: 4 },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  dateRow: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 12 },
  date: { color: colors.text, fontSize: 13 },
  ok: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  conflict: { color: colors.danger, fontSize: 13, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 13 },
  action: { minHeight: 44, justifyContent: 'center' },
  link: { color: colors.primary, fontWeight: '600' },
});
