import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { colors } from '@/theme/colors';
const labels = [
  'Xe & ghế',
  'Điểm đi & giờ đi',
  'Tuyến & điểm nghỉ',
  'Lộ trình & chi phí',
  'Xác nhận đăng',
];
export function PublishStepHeader({
  step,
  onBack,
  backLabel = 'Quay lại bước trước',
  title = 'Đăng chuyến đi',
}: {
  step: number;
  onBack?: () => void;
  backLabel?: string;
  title?: string;
}) {
  return (
    <View cssInterop={false} style={styles.root}>
      <View cssInterop={false} style={styles.row}>
        {onBack && (
          <Pressable
            cssInterop={false}
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            onPress={onBack}
            style={styles.back}
          >
            <Icon icon={ChevronLeft} size="md" tone="ink" />
          </Pressable>
        )}
        <View cssInterop={false} style={styles.flex}>
          <Text cssInterop={false} style={styles.title}>
            {title}
          </Text>
          <Text cssInterop={false} style={styles.hint}>
            Bước {step}/5 · {labels[step - 1]}
          </Text>
        </View>
      </View>
      <View
        cssInterop={false}
        style={styles.progress}
        accessibilityLabel={`Tiến độ: bước ${step} trên 5`}
      >
        {labels.map((label, index) => (
          <View
            cssInterop={false}
            key={label}
            style={[styles.segment, index < step && styles.active]}
          />
        ))}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { gap: 10, padding: 12, backgroundColor: colors.white, borderRadius: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  progress: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  active: { backgroundColor: colors.primary },
});
