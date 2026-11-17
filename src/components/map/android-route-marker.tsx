import { routeMarkerPresentation } from '@/lib/route-marker-presentation';
import { RouteMarker } from '@/components/common/route-marker';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, mapColors } from '@/theme/colors';
import { Car, Navigation } from 'lucide-react-native';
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
  if (variant === 'navigation') {
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel={title ?? 'Vị trí xe cập nhật gần nhất'}
        style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
      >
        <Navigation
          size={34}
          fill={colors.info}
          color={colors.white}
          strokeWidth={2}
          style={{ transform: [{ rotate: `${(bearing ?? 0) - mapBearing - 45}deg` }] }}
        />
      </View>
    );
  }
  if (variant === 'vehicle') {
    const rotation = bearing != null && Number.isFinite(bearing) ? bearing - mapBearing - 90 : 0;
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel={title ?? 'Vị trí xe cập nhật gần nhất'}
        style={styles.vehicle}
      >
        <Car
          size={34}
          color={mapColors.vehicleOutline}
          strokeWidth={2.5}
          style={{ transform: [{ rotate: `${rotation}deg` }] }}
        />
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
  vehicle: {
    width: 46,
    height: 42,
    borderRadius: 16,
    backgroundColor: mapColors.vehicle,
    borderWidth: 1.5,
    borderColor: mapColors.vehicleOutline,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
