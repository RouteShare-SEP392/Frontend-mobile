import { RouteMarker } from '@/components/common/route-marker';
import React, { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Plus, ArrowUp, ArrowDown } from 'lucide-react-native';
import { Trash } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import type { PublishWaypointDraft } from '@/types/publish-trip';
import { colors } from '@/theme/colors';
interface Props {
  waypoints: PublishWaypointDraft[];
  calculating?: boolean;
  preservePolicy?: boolean;
  renderDetails?: (point: PublishWaypointDraft, index: number) => React.ReactNode;
  disabled?: boolean;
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
function WaypointRow({
  waypoint,
  index,
  count,
  onEdit,
  onRemove,
  onMove,
  disabled,
  preservePolicy,
}: RowProps) {
  const edit = useCallback(() => onEdit(waypoint.id), [onEdit, waypoint.id]);
  const remove = useCallback(() => onRemove(waypoint.id), [onRemove, waypoint.id]);
  const up = useCallback(() => onMove(waypoint.id, -1), [onMove, waypoint.id]);
  const down = useCallback(() => onMove(waypoint.id, 1), [onMove, waypoint.id]);
  return (
    <View cssInterop={false} style={styles.row}>
      <Pressable
        cssInterop={false}
        accessibilityLabel={`Sửa điểm dừng ${index + 1}`}
        disabled={disabled}
        onPress={edit}
        style={styles.address}
      >
        <RouteMarker kind="rest" index={index + 1} compact />
        <Text cssInterop={false} style={styles.place}>
          {waypoint.location.label}
        </Text>
      </Pressable>
      <Pressable
        cssInterop={false}
        accessibilityLabel={`Đưa điểm dừng ${index + 1} lên trước`}
        disabled={disabled || index === 0}
        onPress={up}
        style={[styles.icon, index === 0 && styles.disabled]}
      >
        <Icon icon={ArrowUp} size="md" tone="primary" />
      </Pressable>
      <Pressable
        cssInterop={false}
        accessibilityLabel={`Đưa điểm dừng ${index + 1} xuống sau`}
        disabled={disabled || index === count - 1}
        onPress={down}
        style={[styles.icon, index === count - 1 && styles.disabled]}
      >
        <Icon icon={ArrowDown} size="md" tone="primary" />
      </Pressable>
      <Pressable
        cssInterop={false}
        accessibilityLabel={`Xóa điểm dừng ${index + 1}`}
        disabled={disabled || (preservePolicy && count === 1)}
        onPress={remove}
        style={[styles.icon, preservePolicy && count === 1 && styles.disabled]}
      >
        <Icon icon={Trash} size="md" tone="danger" />
      </Pressable>
    </View>
  );
}
export function PublishWaypointList({
  waypoints,
  onAdd,
  onEdit,
  onRemove,
  onMove,
  disabled,
  calculating,
  preservePolicy,
  renderDetails,
}: Props) {
  return (
    <View cssInterop={false} style={styles.root}>
      <Text cssInterop={false} style={styles.title}>
        Điểm dừng
      </Text>
      <Text cssInterop={false} style={styles.hint}>
        {preservePolicy && waypoints.length === 1
          ? 'Chuyến đã đăng cần giữ ít nhất một điểm nghỉ.'
          : 'Điểm mới được tự xếp theo lộ trình.'}
      </Text>
      {waypoints.map((waypoint, index) => (
        <View cssInterop={false} key={waypoint.id} style={styles.stopCard}>
          <WaypointRow
            waypoint={waypoint}
            index={index}
            preservePolicy={preservePolicy}
            count={waypoints.length}
            disabled={disabled}
            onEdit={onEdit}
            onRemove={onRemove}
            onMove={onMove}
          />
          {renderDetails?.(waypoint, index)}
        </View>
      ))}
      <Pressable
        cssInterop={false}
        disabled={disabled || calculating || waypoints.length >= 5}
        accessibilityLabel="Thêm điểm dừng"
        onPress={onAdd}
        style={[styles.add, (disabled || calculating || waypoints.length >= 5) && styles.disabled]}
      >
        <Icon icon={Plus} size="md" tone="primary" />
        <Text cssInterop={false} style={styles.label}>
          Thêm điểm dừng · {waypoints.length}/5
        </Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { gap: 8 },
  stopCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: 'hidden',
  },
  title: { fontWeight: '700', color: colors.text },
  hint: { fontSize: 12, color: colors.textSecondary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
  },
  place: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  address: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minHeight: 48,
    padding: 8,
  },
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
