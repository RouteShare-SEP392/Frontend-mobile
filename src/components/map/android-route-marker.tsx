import { routeMarkerPresentation } from '@/lib/route-marker-presentation';
import { RouteMarker } from '@/components/common/route-marker';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, mapColors } from '@/theme/colors';
import { TopDownCar } from './top-down-car';
interface Props {
  variant?: 'pin' | 'user' | 'vehicle' | 'navigation' | 'itinerary' | 'ring';
  compact?: boolean;
  bearing?: number;
  mapBearing?: number;
  role: 'origin' | 'destination' | 'waypoint' | 'user';
  label?: string;
  title?: string;
  color?: string;
  icon?: 'pickup' | 'dropoff' | 'rest';
}
export function AndroidRouteMarker({
  role,
  title,
  label: markerLabel,
  color,
  variant,
  bearing,
  compact,
  mapBearing = 0,
}: Props) {
  if (variant === 'navigation' || variant === 'vehicle') {
    // Top-down car whose nose follows the direction of travel, like ride-hailing live maps.
    const heading = bearing != null && Number.isFinite(bearing) ? bearing : 0;
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel={title ?? 'Vị trí xe cập nhật gần nhất'}
      >
        <TopDownCar rotation={heading - mapBearing} />
      </View>
    );
  }
  if (variant === 'ring')
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel={title ?? 'Điểm đón / trả khách'}
        style={styles.ring}
      />
    );
  if (role === 'user' || variant === 'user')
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel="Vị trí hiện tại của bạn"
        style={styles.user}
      />
    );
  const presentation = routeMarkerPresentation({
    role,
    variant,
    label: markerLabel,
    color:
      color ??
      (role === 'origin'
        ? mapColors.pickup
        : role === 'destination'
          ? mapColors.dropoff
          : mapColors.rest),
  });
  return (
    <View
      cssInterop={false}
      accessible
      accessibilityLabel={
        title ??
        (role === 'origin'
          ? 'Điểm xuất phát'
          : role === 'destination'
            ? 'Điểm đến'
            : `Điểm nghỉ ${markerLabel ?? ''}`)
      }
    >
      <RouteMarker
        kind={presentation.kind}
        index={presentation.index}
        compact={compact}
        surfaceColor="transparent"
      />
    </View>
  );
}
const styles = StyleSheet.create({
  ring: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 2.5,
    borderColor: colors.text,
  },
  user: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.info,
    borderWidth: 3,
    borderColor: colors.white,
  },
});
