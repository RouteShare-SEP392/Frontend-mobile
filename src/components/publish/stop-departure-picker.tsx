import React, { useCallback, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  type ListRenderItem,
} from 'react-native';
import { formatVietnamTimestamp, getStopDepartureBounds } from '@/lib/publish-trip-schedule';
import { colors } from '@/theme/colors';
interface Props {
  visible: boolean;
  arrivalIso: string;
  maxStopWaitMinutes: number;
  valueIso?: string;
  onConfirm: (valueIso?: string) => void;
  onClose: () => void;
}
export function StopDeparturePicker({
  visible,
  arrivalIso,
  maxStopWaitMinutes,
  valueIso,
  onConfirm,
  onClose,
}: Props) {
  const options = useMemo(() => {
    const { minMinuteMs, maxMinuteMs } = getStopDepartureBounds(arrivalIso, maxStopWaitMinutes);
    const count = Math.floor((maxMinuteMs - minMinuteMs) / 60000) + 1;
    return Number.isFinite(count) && count > 0 && count <= 1441
      ? Array.from({ length: count }, (_, i) => minMinuteMs + i * 60000)
      : [];
  }, [arrivalIso, maxStopWaitMinutes]);
  const renderOption = useCallback<ListRenderItem<number>>(
    ({ item }) => {
      const iso = new Date(item).toISOString(),
        label = formatVietnamTimestamp(iso);
      return (
        <DepartureOption
          iso={iso}
          label={label}
          selected={valueIso === iso}
          onConfirm={onConfirm}
        />
      );
    },
    [valueIso, onConfirm],
  );
  if (!visible) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View cssInterop={false} style={styles.overlay}>
        <View cssInterop={false} style={styles.dim} />
        <View cssInterop={false} style={styles.card}>
          <Text cssInterop={false} style={styles.title}>
            Chọn giờ rời điểm dừng
          </Text>
          <Text cssInterop={false} style={styles.hint}>
            Đến dự kiến: {formatVietnamTimestamp(arrivalIso)} · Rời trong tối đa{' '}
            {maxStopWaitMinutes} phút
          </Text>
          <Pressable
            cssInterop={false}
            accessibilityLabel="Rời ngay khi đến"
            accessibilityState={{ selected: valueIso === undefined }}
            onPress={() => onConfirm(undefined)}
            style={[styles.option, valueIso === undefined && styles.selected]}
          >
            <Text cssInterop={false} style={styles.text}>
              Rời ngay khi đến
            </Text>
          </Pressable>
          <FlatList
            data={options}
            renderItem={renderOption}
            keyExtractor={(item) => String(item)}
            initialNumToRender={8}
            style={styles.list}
            getItemLayout={(_, index) => ({ length: 44, offset: 44 * index, index })}
          />
          <Pressable
            cssInterop={false}
            accessibilityLabel="Đóng chọn giờ rời"
            onPress={onClose}
            style={styles.option}
          >
            <Text cssInterop={false} style={styles.text}>
              Đóng
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
interface OptionProps {
  iso: string;
  label: string;
  selected: boolean;
  onConfirm: (valueIso?: string) => void;
}
function DepartureOption({ iso, label, selected, onConfirm }: OptionProps) {
  const choose = useCallback(() => onConfirm(iso), [onConfirm, iso]);
  return (
    <Pressable
      cssInterop={false}
      accessibilityLabel={`Rời điểm dừng lúc ${label}`}
      accessibilityState={{ selected }}
      onPress={choose}
      style={[styles.option, selected && styles.selected]}
    >
      <Text cssInterop={false} style={styles.text}>
        {label}
      </Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  dim: { ...(StyleSheet.absoluteFill as object), backgroundColor: colors.black, opacity: 0.35 },
  card: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '80%',
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.text },
  hint: { fontSize: 12, color: colors.textSecondary },
  text: { color: colors.primary, fontWeight: '600' },
  option: { height: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 8 },
  selected: { backgroundColor: colors.primarySoft },
  list: { flexGrow: 0, maxHeight: 360 },
});
