import { UberGlyph } from '@/components/ui/uber-glyph';
import React from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { colors } from '@/theme/colors';
import { formatVnd } from '@/lib/cost-estimate';

export function PublishSubmitFooter({
  wizard: w,
  action,
}: {
  wizard: ReturnType<typeof usePublishTrip>;
  action?: {
    label: string;
    homeIcon?: boolean;
    onPress: () => void | Promise<void>;
    disabled?: boolean;
    loading?: boolean;
    requiresValidDraft?: boolean;
  };
}) {
  const valid =
    w.settingsReady &&
    w.baseline.isConfirmed &&
    !w.baseline.busy &&
    w.isRouteCurrent &&
    w.schedule.isValid &&
    !w.checkingSchedule &&
    !w.scheduleConflict &&
    Number.isFinite(w.costPerKm) &&
    w.settings &&
    w.costPerKm >= w.settings.minCostPerKm &&
    w.costPerKm <= w.settings.maxCostPerKm &&
    (!w.recurring || w.recurringWeekdays.length > 0);
  const label =
    action?.label ??
    (w.editingTrip
      ? 'Xem tác động thay đổi'
      : w.recurring
        ? w.submissionError
          ? 'Thử lại kiểm tra lịch'
          : 'Đang kiểm tra lịch…'
        : 'Đăng chuyến đi');
  const busy = action?.loading ?? w.isSubmitting;
  const disabled =
    busy ||
    (action?.requiresValidDraft !== false && !valid) ||
    Boolean(action?.disabled) ||
    (w.recurring && !action && !w.submissionError);
  const money = (value: number) => (Number.isFinite(value) ? value.toLocaleString('vi-VN') : '—');
  return (
    <View cssInterop={false} style={styles.footer}>
      <View cssInterop={false} style={styles.row}>
        <Text cssInterop={false} style={styles.hint}>
          Tổng san sẻ dự kiến / chuyến
        </Text>
        <Text cssInterop={false} style={styles.total}>
          {Number.isFinite(w.estimatedFareTotal) ? formatVnd(w.estimatedFareTotal) : '—'}
        </Text>
      </View>
      <Text cssInterop={false} style={styles.hint}>
        {money(w.costPerKm)} đ/km · Ước tính khi đi hết tuyến
      </Text>
      <Pressable
        cssInterop={false}
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        onPress={action?.onPress ?? w.handleSubmitTrip}
        style={[styles.button, disabled && styles.disabled]}
      >
        {busy ? (
          <ActivityIndicator color={colors.white} />
        ) : action?.homeIcon ? (
          <UberGlyph name="home" size={24} tone="on-primary" />
        ) : (
          <Text cssInterop={false} style={styles.buttonText}>
            {label}
          </Text>
        )}
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  hint: { fontSize: 11, color: colors.textSecondary },
  total: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  button: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  disabled: { backgroundColor: colors.borderStrong },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
