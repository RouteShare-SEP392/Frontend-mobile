import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { colors } from '@/theme/colors';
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
          placeholder="Nhập đơn giá"
          placeholderTextColor={colors.textSecondary}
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
          : min !== undefined && max !== undefined
            ? `Cho phép: ${min.toLocaleString('vi-VN')} – ${max.toLocaleString('vi-VN')} đ/km`
            : 'Chưa tải được khoảng đơn giá cho phép.'}
      </Text>
      {!valid && (
        <Text cssInterop={false} style={styles.error}>
          Nhập đơn giá trong khoảng cho phép để tiếp tục.
        </Text>
      )}
      <Text cssInterop={false} style={styles.hint}>
        Chi phí hiển thị khi có đặt chỗ, theo đoạn đường khách đi và số ghế chia sẻ.
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 14,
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
  hint: { color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  error: { color: colors.danger, fontSize: 12 },
});
