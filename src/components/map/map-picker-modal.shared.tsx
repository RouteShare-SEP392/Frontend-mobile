import { ChevronLeft, LocateFixed, Route, MapPin } from 'lucide-react-native';
import { useWaypointMapPicker } from '@/hooks/use-waypoint-map-picker';
import type { GoongCoordinate, WaypointRouteContext } from './goong-map.types';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, Text, View, StyleSheet, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GoongInteractiveMap } from './goong-interactive-map';
import { MapSheetLayout } from './map-sheet-layout';
import type { MapLocation } from '@/constants/map-locations';
import { colors } from '@/theme/colors';
import { getGoongMaptilesKey } from '@/constants/map-tiles';

export interface MapPickerProps {
  restRoute?: GoongCoordinate[];
  meeting?: {
    label: string;
    marker?: import('./goong-map.types').GoongMapMarker;
    details?: React.ReactNode;
    onMove: () => void;
  };
  visible: boolean;
  routeContext?: WaypointRouteContext;
  routeBusy?: boolean;
  routeError?: string;
  title: string;
  initialLocation?: MapLocation;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
}
function CenterPin({
  x,
  y,
  moving,
  color,
  onShift,
}: {
  x: number;
  y: number;
  moving: boolean;
  color: string;
  onShift: () => void;
}) {
  const [lift] = useState(() => new Animated.Value(0));
  const last = useRef(y);
  const wasMoving = useRef(false);
  useEffect(() => {
    if (last.current !== y && !moving) {
      last.current = y;
      onShift();
    }
  }, [y, moving, onShift]);
  useEffect(() => {
    if (moving === wasMoving.current) return;
    wasMoving.current = moving;
    const animation = Animated.spring(lift, {
      toValue: moving ? 1 : 0,
      speed: 24,
      bounciness: moving ? 3 : 9,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [moving, lift]);
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: x - 18, top: y - 34, width: 36, height: 36 }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          bottom: -1,
          left: 12,
          width: 12,
          height: 6,
          borderRadius: 6,
          backgroundColor: 'black',
          opacity: lift.interpolate({ inputRange: [0, 1], outputRange: [0.34, 0.16] }),
        }}
      />
      <Animated.View
        style={{
          transform: [
            { translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -14] }) },
          ],
        }}
      >
        <MapPin size={36} color="white" fill={color} strokeWidth={1.6} />
      </Animated.View>
    </View>
  );
}
export function PickerContent({
  restRoute,
  meeting,
  title,
  routeContext,
  routeBusy,
  routeError,
  initialLocation,
  onClose,
  onConfirm,
}: Omit<MapPickerProps, 'visible'>) {
  const inset = useSafeAreaInsets();
  const [containerHeight, setContainerHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const restRatios =
    containerHeight > 0 && contentHeight > 0
      ? [
          0.07,
          Math.max(
            0.08,
            Math.min(0.8, Math.ceil(((contentHeight + 28) / containerHeight) * 100) / 100),
          ),
        ]
      : REST_SHEET_RATIOS;
  const sheetRef = useRef<BottomSheet>(null);
  const { picker, livePoint, area, nearest, suggestion, inRange, validateConfirmation } =
    useWaypointMapPicker(routeContext, initialLocation);
  const coordinatePoint = picker.pin;
  const { fitRoute, locateMe } = picker;
  const reviewMarker = meeting?.marker;
  const reviewLatitude = reviewMarker?.latitude;
  const reviewLongitude = reviewMarker?.longitude;
  useEffect(() => {
    if (reviewLatitude != null && reviewLongitude != null) sheetRef.current?.snapToIndex(1);
  }, [reviewLatitude, reviewLongitude]);
  const editingMeeting = Boolean(meeting);
  useEffect(() => {
    if (restRoute && !editingMeeting) fitRoute(restRoute);
  }, [fitRoute, restRoute, editingMeeting]);
  const pinColor = routeContext ? (inRange ? colors.primary : colors.danger) : undefined;
  const confirm = (location: MapLocation) => {
    if (validateConfirmation(location)) onConfirm(location);
  };
  const disabled =
    picker.resolving ||
    picker.moving ||
    !picker.pin ||
    !getGoongMaptilesKey() ||
    !inRange ||
    routeBusy;
  return (
    <MapSheetLayout
      initialIndex={1}
      sheetRef={sheetRef}
      ratios={restRatios}
      onContainerHeightChange={setContainerHeight}
      renderMapOverlay={({ anchor }) =>
        suggestion || meeting?.marker ? null : (
          <CenterPin
            {...anchor}
            moving={picker.moving}
            color={
              pinColor ??
              (title.includes('đến') || title.includes('trả') ? colors.danger : colors.primary)
            }
            onShift={() => {
              if (picker.pin) picker.recenter(picker.pin);
            }}
          />
        )
      }
      topInset={inset.top + 72}
      renderMap={(frame) => (
        <GoongInteractiveMap
          center={picker.center}
          controlsTopInset={inset.top + 52}
          polyline={restRoute ?? routeContext?.displayPoints ?? routeContext?.points}
          showMapControls={!restRoute}
          markers={[
            ...(routeContext?.markers ?? []),
            ...(meeting?.marker ? [meeting.marker] : []),
            ...(suggestion && livePoint
              ? [
                  {
                    latitude: livePoint.latitude,
                    longitude: livePoint.longitude,
                    id: 'original-waypoint',
                    color: colors.textSecondary,
                    variant: 'pin' as const,
                    title: 'Ghim gốc',
                  },
                  {
                    ...suggestion.point,
                    id: 'suggested-waypoint',
                    color: colors.info,
                    variant: 'pin' as const,
                    title: 'Điểm đề xuất',
                  },
                ]
              : []),
          ]}
          onCameraMove={
            meeting
              ? () => {
                  meeting.onMove();
                  picker.onCameraMove();
                }
              : picker.onCameraMove
          }
          onCameraIdle={picker.onCameraIdle}
          allowedArea={area}
          proximityLine={
            !routeContext && livePoint && nearest ? [livePoint, nearest.point] : undefined
          }
          onMapPress={(latitude, longitude) => {
            meeting?.onMove();
            picker.recenter({ latitude, longitude });
            picker.selectPoint({ latitude, longitude });
            sheetRef.current?.snapToIndex(1);
          }}
          zoom={15}
          height={frame.height}
          cameraMode="picker"
          fitPadding={frame.padding}
          cameraRequest={picker.cameraRequest}
          onLocateUser={
            Platform.OS === 'android'
              ? (point) => {
                  meeting?.onMove();
                  picker.locateAt(point);
                  picker.selectPoint({ latitude: point.latitude, longitude: point.longitude });
                }
              : undefined
          }
        />
      )}
      overlay={
        <View cssInterop={false} style={[styles.header, { top: inset.top + 8 }]}>
          <Pressable
            cssInterop={false}
            accessibilityLabel="Đóng bản đồ"
            onPress={onClose}
            style={styles.smallButton}
            accessibilityRole="button"
          >
            <ChevronLeft size={24} color={colors.primary} />
          </Pressable>
          <Text cssInterop={false} style={styles.title}>
            {title}
          </Text>
          {restRoute ? (
            <View style={styles.controls}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Về toàn tuyến"
                style={styles.smallButton}
                onPress={() => {
                  meeting?.onMove();
                  fitRoute(restRoute);
                }}
              >
                <Route size={22} color={colors.primary} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Vị trí hiện tại"
                style={styles.smallButton}
                onPress={() => {
                  meeting?.onMove();
                  void locateMe(true);
                }}
              >
                <LocateFixed size={22} color={colors.primary} />
              </Pressable>
            </View>
          ) : (
            Platform.OS !== 'android' && (
              <Pressable
                cssInterop={false}
                accessibilityLabel="Vị trí hiện tại"
                onPress={() => {
                  meeting?.onMove();
                  void locateMe(true);
                }}
                style={styles.smallButton}
              >
                <Text cssInterop={false}>◎ Vị trí của tôi</Text>
              </Pressable>
            )
          )}
        </View>
      }
    >
      <BottomSheetScrollView
        onContentSizeChange={(_width, height) => setContentHeight(height)}
        contentContainerStyle={[styles.panel, { paddingBottom: inset.bottom + 8 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text cssInterop={false} style={styles.title}>
          {meeting?.marker?.title ??
            (picker.moving
              ? 'Thả để chọn vị trí'
              : picker.pin?.label ||
                (picker.resolving ? 'Đang xác định địa chỉ…' : 'Kéo bản đồ để đặt ghim'))}
        </Text>
        <Text cssInterop={false} style={styles.hint}>
          {meeting
            ? routeBusy
              ? 'Đang kiểm tra giờ, ghế và giá…'
              : meeting.marker
                ? 'Kéo bản đồ để chọn lại.'
                : 'Đặt ghim trên đường màu xanh. Xe sẽ giữ nguyên lộ trình.'
            : restRoute && routeBusy && !routeError
              ? 'Đang tải vùng cho phép…'
              : picker.resolving
                ? 'Đang cập nhật điểm hẹn…'
                : restRoute
                  ? 'Chạm vào vị trí dừng an toàn gần tuyến.'
                  : 'Kéo hoặc thu phóng bản đồ để chỉnh vị trí.'}
        </Text>
        {coordinatePoint && !restRoute && (
          <Text
            cssInterop={false}
            style={styles.coordinates}
            accessibilityLabel="Tọa độ vị trí đang chọn"
          >
            {coordinatePoint.latitude.toFixed(6)}, {coordinatePoint.longitude.toFixed(6)}
          </Text>
        )}
        {routeContext && routeContext.maxWaypointDistanceMeters !== 0 && picker.pin && (
          <View cssInterop={false}>
            <Text cssInterop={false} style={[styles.title, { color: pinColor }]}>
              {suggestion ? 'Ghim gốc' : inRange ? 'Trong vùng cho phép' : 'Ngoài vùng cho phép'}
            </Text>
            <Text cssInterop={false} style={styles.hint}>
              {nearest
                ? `Cách tuyến khoảng ${Math.ceil(nearest.distanceMeters)} m · Tối đa ${routeContext.maxWaypointDistanceMeters / 1000} km`
                : 'Chạm bản đồ để kiểm tra vị trí.'}
            </Text>
            <Text cssInterop={false} style={styles.hint}>
              Vùng tô màu là giới hạn chọn điểm dừng. Bạn tự kiểm tra nơi dừng đỗ an toàn.
            </Text>
          </View>
        )}
        {suggestion && (
          <View cssInterop={false} style={styles.panel}>
            <Text cssInterop={false} style={styles.title}>
              Điểm đề xuất trên đường
            </Text>
            <Text cssInterop={false} style={styles.hint}>
              Ghim xanh dương nằm trên tuyến xe đã chọn, cách ghim gốc khoảng{' '}
              {Math.round(suggestion.distanceMeters)} m. Bạn có thể chọn điểm này hoặc kéo bản đồ để
              chỉnh ghim. Hãy kiểm tra nơi dừng đỗ trước khi xác nhận.
            </Text>
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              disabled={Boolean(routeBusy) || !getGoongMaptilesKey()}
              style={[styles.confirm, (routeBusy || !getGoongMaptilesKey()) && styles.disabled]}
              onPress={async () => {
                const location = await picker.resolveForConfirmation(suggestion.point);
                if (location) confirm(location);
              }}
            >
              <Text cssInterop={false} style={styles.confirmText}>
                Dùng điểm đề xuất
              </Text>
            </Pressable>
          </View>
        )}
        {routeContext && routeContext.maxWaypointDistanceMeters !== 0 && !area && (
          <Text cssInterop={false} style={styles.error}>
            Không tải được vùng chọn điểm dừng. Vui lòng xác nhận lại tuyến.
          </Text>
        )}
        {meeting?.details}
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
        {picker.pin && (
          <>
            <Pressable
              cssInterop={false}
              disabled={Boolean(disabled)}
              accessibilityRole="button"
              accessibilityLabel={
                meeting?.label ?? (routeContext || restRoute ? 'Xác nhận điểm dừng' : undefined)
              }
              style={[styles.confirm, disabled && styles.disabled]}
              onPress={() => {
                if (disabled) return;
                if (picker.pin) confirm(picker.pin);
              }}
            >
              <Text cssInterop={false} style={styles.confirmText}>
                {meeting
                  ? meeting.label
                  : routeContext || restRoute
                    ? 'Xác nhận điểm dừng'
                    : title.includes('đến') || title.includes('trả')
                      ? 'Xác nhận điểm đến'
                      : 'Xác nhận điểm đón'}
              </Text>
            </Pressable>
          </>
        )}
        {!restRoute && (
          <Pressable cssInterop={false} onPress={onClose} style={styles.smallButton}>
            <Text cssInterop={false}>Nhập địa chỉ thay vì chọn trên bản đồ</Text>
          </Pressable>
        )}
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
const REST_SHEET_RATIOS = [0.07, 0.2] as const;
const styles = StyleSheet.create({
  root: { flex: 1 },
  panel: { padding: 16, gap: 8 },
  controls: { flexDirection: 'row' },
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
});
