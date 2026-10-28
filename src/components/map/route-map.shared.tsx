import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  Platform,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { GoongInteractiveMap } from './goong-interactive-map';
import { useComputedRoute } from '@/hooks/use-computed-route';
import { DEFAULT_ROUTE, type MapLocation } from '@/constants/map-locations';
import type { GoongRoutePreview, GoongMapMarker } from './goong-map.types';
import type { MapPadding } from '@/lib/map-viewport';
import { colors } from '@/theme/colors';

export interface RouteMapProps {
  onMarkerPress?: (marker: GoongMapMarker) => void;
  controlsTopInset?: number;
  waypointMarkers?: GoongMapMarker[];
  height?: number;
  style?: StyleProp<ViewStyle>;
  origin?: MapLocation;
  destination?: MapLocation;
  route?: GoongRoutePreview;
  showDetailTags?: boolean;
  interactive?: boolean;
  fitPadding?: MapPadding;
  allowFullscreen?: boolean;
  mapVariant?: 'preview' | 'full';
  originRoleLabel?: 'Điểm đón' | 'Xuất phát';
  /** Turn off GPS on list/preview screens to reduce jank with MapLibre. */
  mapLocationEnabled?: boolean;
}
const EMPTY_WAYPOINT_MARKERS: GoongMapMarker[] = [];
export const RouteMap = React.memo(function RouteMap({
  height,
  onMarkerPress,
  controlsTopInset,
  waypointMarkers = EMPTY_WAYPOINT_MARKERS,
  style,
  origin = DEFAULT_ROUTE.origin,
  destination = DEFAULT_ROUTE.destination,
  route,
  showDetailTags = false,
  interactive = true,
  fitPadding,
  allowFullscreen = true,
  mapVariant = 'full',
  originRoleLabel = 'Điểm đón',
  mapLocationEnabled,
}: RouteMapProps) {
  const computed = useComputedRoute(origin, destination, !route);
  const [fullscreen, setFullscreen] = useState(false);
  const polyline = route?.polyline ?? computed.polyline;
  const distance = route?.distanceMeters ?? computed.distanceMeters;
  const seconds = route?.durationSeconds ?? computed.durationSeconds;
  const center = useMemo(
    () => ({
      latitude: (origin.latitude + destination.latitude) / 2,
      longitude: (origin.longitude + destination.longitude) / 2,
    }),
    [origin, destination],
  );
  const markers = useMemo(() => {
    const routeStart = polyline.length > 0 ? polyline[0] : origin;
    const routeEnd = polyline.length > 0 ? polyline[polyline.length - 1] : destination;
    return [
      {
        ...origin,
        latitude: routeStart.latitude,
        longitude: routeStart.longitude,
        color: colors.primary,
        ...(Platform.OS === 'android' ? { role: 'origin' as const, title: originRoleLabel } : {}),
      },
      ...waypointMarkers,
      {
        ...destination,
        latitude: routeEnd.latitude,
        longitude: routeEnd.longitude,
        color: Platform.OS === 'android' ? colors.danger : colors.warning,
        ...(Platform.OS === 'android' ? { role: 'destination' as const, title: 'Điểm đến' } : {}),
      },
    ];
  }, [origin, destination, originRoleLabel, waypointMarkers, polyline]);
  const map = (expanded: boolean) => (
    <GoongInteractiveMap
      center={center}
      controlsTopInset={controlsTopInset}
      locationEnabled={mapLocationEnabled ?? (!fullscreen || expanded)}
      markers={markers}
      onMarkerPress={onMarkerPress}
      polyline={polyline}
      height={expanded ? undefined : height}
      interactive={interactive}
      fitPadding={expanded ? { top: 80, bottom: 48 } : fitPadding}
      mapVariant={mapVariant}
      isEstimatedRoute={!route && computed.isEstimated}
      style={styles.fill}
    />
  );
  return (
    <View
      cssInterop={false}
      style={[height == null ? styles.fill : { height }, styles.root, style]}
    >
      {map(false)}
      {showDetailTags && (
        <View cssInterop={false} style={styles.summary}>
          <Text cssInterop={false} style={styles.text} numberOfLines={2}>
            {origin.label} → {destination.label}
          </Text>
          <Text cssInterop={false} style={styles.text}>
            {(distance / 1000).toFixed(1)} km · {Math.ceil(seconds / 60)} phút
          </Text>
        </View>
      )}
      {allowFullscreen && (
        <Pressable
          cssInterop={false}
          style={styles.expand}
          onPress={() => setFullscreen(true)}
          accessibilityLabel="Xem bản đồ toàn màn hình"
        >
          <Text cssInterop={false}>⤢</Text>
        </Pressable>
      )}
      {fullscreen && (
        <Modal visible onRequestClose={() => setFullscreen(false)}>
          <View cssInterop={false} style={styles.fill}>
            {map(true)}
            <Pressable
              cssInterop={false}
              style={styles.expand}
              onPress={() => setFullscreen(false)}
              accessibilityLabel="Đóng bản đồ toàn màn hình"
            >
              <Text cssInterop={false}>‹ Quay lại</Text>
            </Pressable>
          </View>
        </Modal>
      )}
    </View>
  );
});
const styles = StyleSheet.create({
  root: { overflow: 'hidden', backgroundColor: colors.surfaceMuted },
  fill: { flex: 1 },
  summary: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 12,
    backgroundColor: colors.white,
    padding: 12,
  },
  text: { color: colors.textSecondary, fontSize: 12 },
  expand: {
    position: 'absolute',
    top: 16,
    left: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
});
