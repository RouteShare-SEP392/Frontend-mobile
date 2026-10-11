import React, { useState } from 'react';
import { Modal, Pressable, Text, View, StyleSheet, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GoongInteractiveMap } from './goong-interactive-map';
import { MapSheetLayout } from './map-sheet-layout';
import { useGoongMapPicker } from '@/hooks/use-goong-map-picker';
import type { MapLocation } from '@/constants/map-locations';
import { colors } from '@/theme/colors';
import { foregroundLocation } from '@/lib/foreground-location.android';
import { getGoongMaptilesKey } from '@/constants/map-tiles';

export interface MapPickerProps {
  visible: boolean;
  title: string;
  initialLocation?: MapLocation;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
}
function PickerContent({
  title,
  initialLocation,
  onClose,
  onConfirm,
}: Omit<MapPickerProps, 'visible'>) {
  const inset = useSafeAreaInsets();
  const picker = useGoongMapPicker(initialLocation);
  const [followingUser, setFollowingUser] = useState(false);
  const disabled = picker.resolving || picker.moving || !picker.pin || !getGoongMaptilesKey();
  return (
    <MapSheetLayout
      topInset={inset.top + 72}
      renderMap={(frame) => (
        <GoongInteractiveMap
          center={picker.center}
          zoom={15}
          height={frame.height}
          cameraMode="picker"
          fitPadding={frame.padding}
          cameraRequest={picker.cameraRequest}
          onFollowingUserChange={Platform.OS === 'android' ? setFollowingUser : undefined}
          onLocateUser={Platform.OS === 'android' ? picker.locateAt : undefined}
          onCameraMove={picker.onCameraMove}
          onCameraIdle={picker.onCameraIdle}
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
                Platform.OS === 'android' &&
                  title.includes('đến') && { backgroundColor: colors.danger },
              ]}
            >
              {Platform.OS === 'android' && (
                <Text cssInterop={false} style={styles.pinLetter}>
                  {title.includes('đến') ? 'B' : 'A'}
                </Text>
              )}
            </View>
            <View
              cssInterop={false}
              style={[
                styles.pinTip,
                Platform.OS === 'android' &&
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
        {picker.locationError && (
          <Text cssInterop={false} style={styles.error}>
            {picker.locationError}
          </Text>
        )}
        <Pressable
          cssInterop={false}
          disabled={Boolean(disabled)}
          accessibilityRole="button"
          style={[styles.confirm, disabled && styles.disabled]}
          onPress={() => {
            if (disabled) return;
            if (followingUser) {
              const position = foregroundLocation.getSnapshot().position;
              if (position)
                void picker.resolveForConfirmation(position).then((selected) => {
                  if (selected) onConfirm(selected);
                });
              else void foregroundLocation.request();
            } else if (picker.pin) onConfirm(picker.pin);
          }}
        >
          <Text cssInterop={false} style={styles.confirmText}>
            {followingUser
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
