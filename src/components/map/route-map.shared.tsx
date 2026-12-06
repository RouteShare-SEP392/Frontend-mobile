import { ChevronLeft } from 'lucide-react-native';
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
import { type MapLocation } from '@/constants/map-locations';
import type { GoongRoutePreview, GoongMapMarker, GoongMapProps } from './goong-map.types';
import type { MapPadding } from '@/lib/map-viewport';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/button';

export interface RouteMapProps {
  itineraryMarkers?: boolean;
  endpointPins?: boolean;
  locationEnabled?: boolean;
  onMarkerPress?: (marker: GoongMapMarker) => void;
  onUserZoom?: () => void;
  androidFrameRateLimit?: 30 | 60;
  mapStyleDetail?: 'full';
  showMapControls?: boolean;
  controlsTopInset?: number;
  routeErrorTopInset?: number;
  waypointMarkers?: GoongMapMarker[];
  height?: number;
  style?: StyleProp<ViewStyle>;
  origin?: MapLocation;
  destination?: MapLocation;
  route?: GoongRoutePreview;
  allowedArea?: GoongMapProps['allowedArea'];
  showDetailTags?: boolean;
  interactive?: boolean;
  fitPadding?: MapPadding;
  allowFullscreen?: boolean;
  mapVariant?: 'preview' | 'full';
  originRoleLabel?: 'Điểm đón' | 'Xuất phát';
}
const EMPTY_WAYPOINT_MARKERS: GoongMapMarker[] = [];
export const RouteMap = React.memo(function RouteMap(props: RouteMapProps) {
  if (!props.origin || !props.destination)
    return (
      <View
        cssInterop={false}
        style={[styles.fill, props.height ? { height: props.height } : undefined]}
      >
        <Text cssInterop={false}>Chọn điểm xuất phát và điểm đến để xem lộ trình.</Text>
      </View>
    );
  return <SelectedRouteMap {...props} origin={props.origin} destination={props.destination} />;
});
function SelectedRouteMap({
  height,
  onMarkerPress,
  onUserZoom,
  androidFrameRateLimit,
  mapStyleDetail,
  controlsTopInset,
  routeErrorTopInset,
  showMapControls,
  waypointMarkers = EMPTY_WAYPOINT_MARKERS,
  style,
  origin,
  destination,
  route,
  allowedArea,
  showDetailTags = false,
  interactive = true,
  fitPadding,
  allowFullscreen = true,
  mapVariant = 'full',
  originRoleLabel = 'Điểm đón',
  itineraryMarkers = true,
  endpointPins = false,
  locationEnabled = true,
}: RouteMapProps & { origin: MapLocation; destination: MapLocation }) {
  const computed = useComputedRoute(origin, destination, !route);
  const [fullscreen, setFullscreen] = useState(false);
  const [routeErrorHeight, setRouteErrorHeight] = useState(0);
  const routeErrorBottom =
    routeErrorTopInset !== undefined && computed.routeUnavailable
      ? routeErrorTopInset + routeErrorHeight + 12
      : 0;
  const mapPadding = useMemo(
    () =>
      routeErrorBottom > (fitPadding?.top ?? 0)
        ? { ...fitPadding, top: routeErrorBottom }
        : fitPadding,
    [fitPadding, routeErrorBottom],
  );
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
  const markers = useMemo(
    () => [
      {
        ...origin,
        color: colors.primary,
        ...(itineraryMarkers
          ? {
              role: 'origin' as const,
              title: 'Điểm xuất phát',
              variant: endpointPins ? ('pin' as const) : ('itinerary' as const),
            }
          : Platform.OS === 'android'
            ? { role: 'origin' as const, title: originRoleLabel }
            : {}),
      },
      ...waypointMarkers.map((marker) =>
        itineraryMarkers && !marker.variant
          ? { ...marker, role: 'waypoint' as const, variant: 'itinerary' as const }
          : marker,
      ),
      {
        ...destination,
        color: itineraryMarkers || Platform.OS === 'android' ? colors.danger : colors.warning,
        ...(itineraryMarkers
          ? {
              role: 'destination' as const,
              title: 'Điểm đến',
              variant: endpointPins ? ('pin' as const) : ('itinerary' as const),
            }
          : Platform.OS === 'android'
            ? { role: 'destination' as const, title: 'Điểm đến' }
            : {}),
      },
    ],
    [origin, destination, originRoleLabel, waypointMarkers, itineraryMarkers, endpointPins],
  );
  const map = (expanded: boolean) => (
    <GoongInteractiveMap
      center={center}
      controlsTopInset={controlsTopInset}
      showMapControls={showMapControls}
      locationEnabled={locationEnabled && (!fullscreen || expanded)}
      markers={markers}
      onMarkerPress={onMarkerPress}
      onUserZoom={onUserZoom}
      androidFrameRateLimit={androidFrameRateLimit}
      mapStyleDetail={mapStyleDetail}
      polyline={polyline}
      height={expanded ? undefined : height}
      interactive={interactive}
      fitPadding={expanded ? { top: 80, bottom: 48 } : mapPadding}
      allowedArea={allowedArea}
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
      {routeErrorTopInset !== undefined && computed.routeUnavailable && (
        <View
          className="absolute left-3 right-3 flex-row flex-wrap items-center gap-2 rounded-xl bg-surface px-3 py-2"
          style={{ top: routeErrorTopInset }}
          onLayout={(event) => setRouteErrorHeight(event.nativeEvent.layout.height)}
        >
          <Text className="min-w-0 flex-1 text-sm text-ink">Không thể tải đường đi.</Text>
          <Button
            variant="secondary"
            accessibilityLabel="Thử tải lại đường đi"
            onPress={() => void computed.refetch().catch(() => {})}
          >
            Thử lại
          </Button>
        </View>
      )}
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
              accessibilityRole="button"
              cssInterop={false}
              style={[styles.expand, styles.back]}
              onPress={() => setFullscreen(false)}
              accessibilityLabel="Đóng bản đồ toàn màn hình"
            >
              <ChevronLeft size={24} color={colors.primary} />
            </Pressable>
          </View>
        </Modal>
      )}
    </View>
  );
}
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
  back: { backgroundColor: 'transparent' },
  expand: {
    position: 'absolute',
    top: 16,
    left: 16,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.white,
  },
});
