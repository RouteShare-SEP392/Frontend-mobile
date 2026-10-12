import { useWaypointMapPicker } from '@/hooks/use-waypoint-map-picker';
import type { WaypointRouteContext } from './goong-map.types';
import React, { useState } from 'react';
import { Modal, Pressable, Text, View, StyleSheet, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GoongInteractiveMap } from './goong-interactive-map';
import { MapSheetLayout } from './map-sheet-layout';
import type { MapLocation } from '@/constants/map-locations';
import { colors } from '@/theme/colors';
import { foregroundLocation } from '@/lib/foreground-location.android';
import { getGoongMaptilesKey } from '@/constants/map-tiles';

export interface MapPickerProps {
  visible: boolean;
  routeContext?: WaypointRouteContext;
  routeBusy?: boolean;
  routeError?: string;
  title: string;
  initialLocation?: MapLocation;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
}
export function PickerContent({
  title,
  routeContext,
  routeBusy,
  routeError,
  initialLocation,
  onClose,
  onConfirm,
}: Omit<MapPickerProps, 'visible'>) {
  const inset = useSafeAreaInsets();
  const {
    picker,
    livePoint,
    area,
    nearest,
    inRange,
    onCameraIdle,
    onPickerPositionChange,
    validateConfirmation,
  } = useWaypointMapPicker(routeContext, initialLocation);
  const coordinatePoint = livePoint ?? picker.center;
  const pinColor = routeContext ? (inRange ? colors.primary : colors.danger) : undefined;
  const confirm = (location: MapLocation) => {
    if (validateConfirmation(location)) onConfirm(location);
  };
  const [followingUser, setFollowingUser] = useState(false);
  const disabled =
    picker.resolving ||
    picker.moving ||
    !picker.pin ||
    !getGoongMaptilesKey() ||
    !inRange ||
    routeBusy;
  return (
    <MapSheetLayout
      topInset={inset.top + 72}
      renderMap={(frame) => (
        <GoongInteractiveMap
          center={picker.center}
          controlsTopInset={inset.top + 76}
          polyline={routeContext?.points}
          markers={routeContext?.markers}
          allowedArea={area}
          proximityLine={livePoint && nearest ? [livePoint, nearest.point] : undefined}
          onPickerPositionChange={routeContext ? onPickerPositionChange : undefined}
          zoom={15}
          height={frame.height}
          cameraMode="picker"
          fitPadding={frame.padding}
          cameraRequest={picker.cameraRequest}
          onFollowingUserChange={Platform.OS === 'android' ? setFollowingUser : undefined}
          onLocateUser={Platform.OS === 'android' ? picker.locateAt : undefined}
          onCameraMove={picker.onCameraMove}
          onCameraIdle={onCameraIdle}
        />
      )}
      renderMapOverlay={(frame) =>
        followingUser ? null : (
          <View
            cssInterop={false}
            pointerEvents="none"
            style={[styles.pin, { left: frame.anchor.x - 16, top: frame.anchor.y - 40 }]}
          >
            <View
              cssInterop={false}
              style={[
                styles.pinCircle,
                pinColor && { backgroundColor: pinColor },
                Platform.OS === 'android' &&
                  !routeContext &&
                  title.includes('đến') && { backgroundColor: colors.danger },
              ]}
            >
              {Platform.OS === 'android' && (
                <Text cssInterop={false} style={styles.pinLetter}>
                  {routeContext
                    ? (routeContext.pinLabel ?? '+')
                    : title.includes('đến')
                      ? 'B'
                      : 'A'}
                </Text>
              )}
            </View>
            <View
              cssInterop={false}
              style={[
                styles.pinTip,
                pinColor && { borderTopColor: pinColor },
                Platform.OS === 'android' &&
                  !routeContext &&
                  title.includes('đến') && { borderTopColor: colors.danger },
              ]}
            />
          </View>
        )
      }
      overlay={
        <View cssInterop={false} style={[styles.header, { top: inset.top + 8 }]}>
          <Pressable
            cssInterop={false}
            accessibilityLabel="Đóng bản đồ"
            onPress={onClose}
            style={styles.smallButton}
          >
            <Text cssInterop={false}>‹ Quay lại</Text>
          </Pressable>
          <Text cssInterop={false} style={styles.title}>
            {title}
          </Text>
          {Platform.OS !== 'android' && (
            <Pressable
              cssInterop={false}
              accessibilityLabel="Vị trí hiện tại"
              onPress={picker.locateMe}
              style={styles.smallButton}
            >
              <Text cssInterop={false}>◎ Vị trí của tôi</Text>
            </Pressable>
          )}
        </View>
      }
    >
      <BottomSheetScrollView
        contentContainerStyle={[styles.panel, { paddingBottom: inset.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text cssInterop={false} style={styles.title}>
          {followingUser
            ? 'Vị trí hiện tại của bạn'
            : picker.pin?.label || 'Kéo bản đồ để chọn địa điểm'}
        </Text>
        <Text cssInterop={false} style={styles.hint}>
          {picker.moving
            ? 'Đang di chuyển ghim...'
            : picker.resolving
              ? 'Đang xác định địa chỉ...'
              : 'Kéo bảng thông tin xuống để xem thêm bản đồ.'}
        </Text>
        {coordinatePoint && (
          <Text
            cssInterop={false}
            style={styles.coordinates}
            accessibilityLabel="Tọa độ vị trí đang chọn"
          >
            {coordinatePoint.latitude.toFixed(6)}, {coordinatePoint.longitude.toFixed(6)}
          </Text>
        )}
        {routeContext && (
          <View cssInterop={false}>
            <Text cssInterop={false} style={[styles.title, { color: pinColor }]}>
              {inRange ? 'Trong vùng cho phép' : 'Ngoài vùng cho phép'}
            </Text>
            <Text cssInterop={false} style={styles.hint}>
              {nearest
                ? `Cách tuyến khoảng ${Math.ceil(nearest.distanceMeters)} m · Tối đa ${routeContext.maxWaypointDistanceMeters / 1000} km`
                : 'Di chuyển ghim để kiểm tra vị trí.'}
            </Text>
            <Text cssInterop={false} style={styles.hint}>
              Vùng tô màu là giới hạn chọn điểm nghỉ. Bạn tự kiểm tra nơi dừng đỗ an toàn.
            </Text>
          </View>
        )}
        {routeContext && !area && (
          <Text cssInterop={false} style={styles.error}>
            Không tải được vùng chọn điểm nghỉ. Vui lòng xác nhận lại tuyến.
          </Text>
        )}
        {routeError && (
          <Text cssInterop={false} style={styles.error}>
            {routeError}
          </Text>
        )}
        {picker.locationError && (
          <Text cssInterop={false} style={styles.error}>
            {picker.locationError}
          </Text>
        )}
        <Pressable
          cssInterop={false}
          disabled={Boolean(disabled)}
          accessibilityRole="button"
          accessibilityLabel={routeContext ? 'Xác nhận điểm nghỉ' : undefined}
          style={[styles.confirm, disabled && styles.disabled]}
          onPress={() => {
            if (disabled) return;
            if (followingUser) {
              const position = foregroundLocation.getSnapshot().position;
              if (position)
                void picker.resolveForConfirmation(position).then((selected) => {
                  if (selected) confirm(selected);
                });
              else void foregroundLocation.request();
            } else if (picker.pin) confirm(picker.pin);
          }}
        >
          <Text cssInterop={false} style={styles.confirmText}>
            {routeContext
              ? 'Xác nhận điểm nghỉ'
              : followingUser
                ? 'Xác nhận vị trí hiện tại'
                : title.includes('đến') || title.includes('trả')
                  ? 'Xác nhận điểm đến'
                  : 'Xác nhận điểm đón'}
          </Text>
        </Pressable>
        <Pressable cssInterop={false} onPress={onClose} style={styles.smallButton}>
          <Text cssInterop={false}>Nhập địa chỉ thay vì chọn trên bản đồ</Text>
        </Pressable>
      </BottomSheetScrollView>
    </MapSheetLayout>
  );
}
export function MapPickerModal({ visible, ...props }: MapPickerProps) {
  if (!visible) return null;
  return (
    <Modal visible hardwareAccelerated animationType="none" onRequestClose={props.onClose}>
      <GestureHandlerRootView style={styles.root}>
        <PickerContent {...props} />
      </GestureHandlerRootView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 },
  panel: { padding: 24, gap: 16 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  hint: { fontSize: 13, color: colors.textSecondary },
  coordinates: { color: colors.textSubtle, fontSize: 11 },
  error: { color: colors.danger, fontSize: 13 },
  header: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    padding: 8,
    borderRadius: 16,
  },
  smallButton: { padding: 12 },
  confirm: { padding: 16, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center' },
  disabled: { backgroundColor: colors.borderStrong },
  confirmText: { color: colors.white, fontWeight: '700' },
  pin: { position: 'absolute', width: 32, height: 40, alignItems: 'center' },
  pinLetter: { color: colors.white, fontSize: 14, fontWeight: '700' },
  pinCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.white,
  },
  pinTip: {
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: colors.primary,
    marginTop: -2,
  },
});
