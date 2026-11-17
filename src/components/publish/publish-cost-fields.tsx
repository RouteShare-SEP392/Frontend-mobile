import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { colors } from '@/theme/colors';
import { formatVnd } from '@/lib/cost-estimate';
export function PublishCostFields({ wizard: w }: { wizard: ReturnType<typeof usePublishTrip> }) {
  const [value, setValue] = useState(Number.isFinite(w.costPerKm) ? String(w.costPerKm) : '');
  const min = w.settings?.minCostPerKm,
    max = w.settings?.maxCostPerKm;
  const valid =
    Number.isFinite(w.costPerKm) &&
    min !== undefined &&
    max !== undefined &&
    w.costPerKm >= min &&
    w.costPerKm <= max;
  return (
    <View cssInterop={false} style={styles.card}>
      <Text cssInterop={false} style={styles.title}>
        Đơn giá xăng xe san sẻ
      </Text>
      <View cssInterop={false} style={styles.row}>
        <TextInput
          cssInterop={false}
          accessibilityLabel="Nhập đơn giá san sẻ mỗi km"
          keyboardType="number-pad"
          editable={!w.editingTrip && !w.isSubmitting}
          value={w.editingTrip ? String(w.costPerKm) : value}
          onChangeText={(text) => {
            const next = text.replace(/[^0-9]/g, '');
            setValue(next);
            w.setCostPerKm(next ? Number(next) : Number.NaN);
          }}
          style={styles.input}
        />
        <Text cssInterop={false} style={styles.hint}>
          đ / km
        </Text>
      </View>
      <Text cssInterop={false} style={styles.hint}>
        {w.editingTrip
          ? 'Giữ nguyên đơn giá đã đăng.'
          : `Cho phép: ${min?.toLocaleString('vi-VN')} – ${max?.toLocaleString('vi-VN')} đ/km`}
      </Text>
      {!valid && (
        <Text cssInterop={false} style={styles.error}>
          Nhập đơn giá trong khoảng cho phép để tiếp tục.
        </Text>
      )}
      <Text cssInterop={false} style={styles.title}>
        Tổng phần san sẻ dự kiến: {valid ? formatVnd(w.estimatedFareTotal) : '—'}
      </Text>
      <Text cssInterop={false} style={styles.hint}>
        Đây là tổng phần san sẻ trên tuyến, không phải giá mỗi hành khách. Quyết toán theo chặng và
        hành khách thực tế.
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1,
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 12 },
  error: { color: colors.danger, fontSize: 12 },
});
