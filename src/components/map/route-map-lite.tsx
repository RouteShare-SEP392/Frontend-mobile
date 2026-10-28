import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
  Pressable,
  LayoutChangeEvent,
} from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useComputedRoute } from '@/hooks/use-computed-route';
import type { MapLocation } from '@/constants/map-locations';
import { DEFAULT_ROUTE } from '@/constants/map-locations';
import { projectRouteToSchematic, schematicPolyline } from '@/lib/map-schematic';
import { colors } from '@/theme/colors';

export interface RouteMapLiteProps {
  origin?: MapLocation;
  destination?: MapLocation;
  height?: number;
  style?: StyleProp<ViewStyle>;
  /** Fill parent (modal) instead of fixed height. */
  fillContainer?: boolean;
}

/**
 * Lightweight route preview (no MapLibre / no tiles) — smooth on emulator.
 */
export const RouteMapLite = React.memo(function RouteMapLite({
  origin = DEFAULT_ROUTE.origin,
  destination = DEFAULT_ROUTE.destination,
  height = 200,
  style,
  fillContainer = false,
}: RouteMapLiteProps) {
  const computed = useComputedRoute(origin, destination, true, 320);
  const [layout, setLayout] = useState({ width: 360, height: fillContainer ? 480 : height });
  const [zoom, setZoom] = useState(1);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height: nextHeight } = event.nativeEvent.layout;
    if (width > 0 && nextHeight > 0) {
      setLayout({ width, height: nextHeight });
    }
  }, []);

  const drawPoints = useMemo(() => {
    if (computed.polyline.length >= 2) return computed.polyline;
    return [
      { latitude: origin.latitude, longitude: origin.longitude },
      { latitude: destination.latitude, longitude: destination.longitude },
    ];
  }, [computed.polyline, origin, destination]);

  const projected = useMemo(
    () => projectRouteToSchematic(drawPoints, layout.width, layout.height),
    [drawPoints, layout.width, layout.height],
  );
  const pathD = useMemo(() => schematicPolyline(projected), [projected]);
  const originPt = projected[0];
  const destPt = projected[projected.length - 1];

  const containerStyle = fillContainer
    ? [styles.root, styles.rootFill, style]
    : [styles.root, { height }, style];

  return (
    <View style={containerStyle} onLayout={onLayout} accessibilityRole="image">
      <Pressable
        style={styles.zoomTap}
        onPress={() => setZoom((z) => (z > 1.2 ? 1 : 1.75))}
        accessibilityRole="button"
        accessibilityLabel="Phóng to hoặc thu nhỏ lộ trình"
      >
        <View style={[styles.svgWrap, { transform: [{ scale: zoom }] }]}>
          <Svg
            width={layout.width}
            height={layout.height}
            viewBox={`0 0 ${layout.width} ${layout.height}`}
          >
            <Defs>
              <LinearGradient id="routeFade" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={colors.primary} stopOpacity="0.35" />
                <Stop offset="1" stopColor={colors.primary} stopOpacity="0.9" />
              </LinearGradient>
            </Defs>
            {pathD.length > 0 && (
              <>
                <Path
                  d={pathD}
                  stroke="rgba(31, 92, 69, 0.18)"
                  strokeWidth={12}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <Path
                  d={pathD}
                  stroke="url(#routeFade)"
                  strokeWidth={6}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={computed.isEstimated ? '10 8' : undefined}
                />
              </>
            )}
            {originPt && (
              <Circle
                cx={originPt.x}
                cy={originPt.y}
                r={10}
                fill={colors.primary}
                stroke="#fff"
                strokeWidth={3}
              />
            )}
            {destPt && (
              <Circle
                cx={destPt.x}
                cy={destPt.y}
                r={10}
                fill={colors.danger}
                stroke="#fff"
                strokeWidth={3}
              />
            )}
          </Svg>
        </View>
      </Pressable>

      <View style={styles.legend} pointerEvents="none">
        <Text style={styles.legendText} numberOfLines={1}>
          {origin.label ?? 'Điểm đón'} → {destination.label ?? 'Điểm đến'}
        </Text>
        {!computed.isEstimated && (
          <Text style={styles.legendMeta}>
            {(computed.distanceMeters / 1000).toFixed(1)} km ·{' '}
            {Math.ceil(computed.durationSeconds / 60)} phút
          </Text>
        )}
        {computed.isEstimated && computed.loading && (
          <Text style={styles.legendMeta}>Đang tải lộ trình Goong…</Text>
        )}
        {fillContainer && (
          <Text style={styles.legendHint}>Chạm để phóng to / thu nhỏ lộ trình</Text>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#e8ece9',
  },
  rootFill: {
    flex: 1,
  },
  zoomTap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgWrap: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  legendText: { fontSize: 12, fontWeight: '600', color: colors.text },
  legendMeta: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  legendHint: { fontSize: 10, color: colors.textMuted, marginTop: 4 },
});
