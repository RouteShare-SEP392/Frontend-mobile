import React, { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react-native';
import type { PublishWaypointDraft } from '@/types/publish-trip';
import { colors } from '@/theme/colors';
interface Props {
  waypoints: PublishWaypointDraft[];
  onAdd: () => void;
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, delta: -1 | 1) => void;
}
interface RowProps extends Omit<Props, 'waypoints' | 'onAdd'> {
  waypoint: PublishWaypointDraft;
  index: number;
  count: number;
}
function WaypointRow({ waypoint, index, count, onEdit, onRemove, onMove }: RowProps) {
  const edit = useCallback(() => onEdit(waypoint.id), [onEdit, waypoint.id]);
  const remove = useCallback(() => onRemove(waypoint.id), [onRemove, waypoint.id]);
  const up = useCallback(() => onMove(waypoint.id, -1), [onMove, waypoint.id]);
  const down = useCallback(() => onMove(waypoint.id, 1), [onMove, waypoint.id]);
  return (
    <View cssInterop={false} style={styles.row}>
      <Pressable
        cssInterop={false}
        accessibilityLabel={`Sửa điểm dừng nghỉ ${index + 1}`}
        onPress={edit}
        style={styles.address}
      >
        <Text cssInterop={false} style={styles.label}>
          {index + 1}. {waypoint.location.label}
        </Text>
      </Pressable>
      <Pressable
        cssInterop={false}
        accessibilityLabel={`Đưa điểm dừng ${index + 1} lên trước`}
        disabled={index === 0}
        onPress={up}
        style={[styles.icon, index === 0 && styles.disabled]}
      >
        <ArrowUp size={18} color={colors.primary} />
      </Pressable>
      <Pressable
        cssInterop={false}
        accessibilityLabel={`Đưa điểm dừng ${index + 1} xuống sau`}
        disabled={index === count - 1}
        onPress={down}
        style={[styles.icon, index === count - 1 && styles.disabled]}
      >
        <ArrowDown size={18} color={colors.primary} />
      </Pressable>
      <Pressable
        cssInterop={false}
        accessibilityLabel={`Xóa điểm dừng nghỉ ${index + 1}`}
        onPress={remove}
        style={styles.icon}
      >
        <Trash2 size={18} color={colors.danger} />
      </Pressable>
    </View>
  );
}
export function PublishWaypointList({ waypoints, onAdd, onEdit, onRemove, onMove }: Props) {
  return (
    <View cssInterop={false} style={styles.root}>
      <Text cssInterop={false} style={styles.title}>
        Điểm dừng nghỉ (tùy chọn)
      </Text>
      <Text cssInterop={false} style={styles.hint}>
        Nơi bạn dự định ghé/nghỉ; không giới hạn điểm đón, trả khách.
      </Text>
      {waypoints.map((waypoint, index) => (
        <WaypointRow
          key={waypoint.id}
          waypoint={waypoint}
          index={index}
          count={waypoints.length}
          onEdit={onEdit}
          onRemove={onRemove}
          onMove={onMove}
        />
      ))}
      <Pressable
        cssInterop={false}
        disabled={waypoints.length >= 5}
        accessibilityLabel="Thêm điểm dừng nghỉ"
        onPress={onAdd}
        style={[styles.add, waypoints.length >= 5 && styles.disabled]}
      >
        <Plus size={18} color={colors.primary} />
        <Text cssInterop={false} style={styles.label}>
          Thêm điểm dừng · {waypoints.length}/5
        </Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { marginHorizontal: 20, marginTop: 16, gap: 8 },
  title: { fontWeight: '700', color: colors.text },
  hint: { fontSize: 12, color: colors.textSecondary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
  },
  address: { flex: 1, minHeight: 44, justifyContent: 'center', padding: 8 },
  label: { fontSize: 12, color: colors.primary },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.35 },
  add: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: 12,
    backgroundColor: colors.white,
  },
});
