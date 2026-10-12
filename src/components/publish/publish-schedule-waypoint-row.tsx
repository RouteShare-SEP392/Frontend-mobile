import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Clock } from 'lucide-react-native';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { colors } from '@/theme/colors';
import { publishScheduleStyles as styles } from './publish-schedule.styles';
interface Props {
  hideLabel?: boolean;
  id: string;
  label: string;
  index: number;
  arrivalIso: string;
  departureIso: string;
  error?: string;
  disabled: boolean;
  onEdit: (id: string) => void;
}
export function PublishScheduleWaypointRow({
  id,
  hideLabel,
  label,
  index,
  arrivalIso,
  departureIso,
  error,
  disabled,
  onEdit,
}: Props) {
  const edit = useCallback(() => onEdit(id), [onEdit, id]);
  return (
    <View cssInterop={false} style={styles.card}>
      {!hideLabel && (
        <Text cssInterop={false} style={styles.label}>
          {index + 1}. {label}
        </Text>
      )}
      <Text cssInterop={false} style={styles.hint}>
        Đến dự kiến: {formatVietnamTimestamp(arrivalIso)}
      </Text>
      <Pressable
        cssInterop={false}
        disabled={disabled}
        accessibilityLabel={`Chọn giờ rời điểm dừng ${index + 1}`}
        onPress={edit}
        style={styles.control}
      >
        <Clock size={18} color={colors.primary} />
        <Text cssInterop={false} style={styles.label}>
          Chọn giờ rời · {formatVietnamTimestamp(departureIso)}
        </Text>
      </Pressable>
      {error && (
        <Text cssInterop={false} accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}
