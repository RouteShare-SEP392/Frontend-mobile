import { RouteMarker } from '@/components/common/route-marker';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, mapColors } from '@/theme/colors';
import { Coffee, UserRound, Flag, Car, Navigation } from 'lucide-react-native';
interface Props {
  variant?: 'pin' | 'user' | 'vehicle' | 'navigation' | 'itinerary';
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
  icon,
  variant,
  bearing,
  mapBearing = 0,
}: Props) {
  if (variant === 'itinerary') {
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
          kind={role === 'origin' ? 'origin' : role === 'destination' ? 'destination' : 'rest'}
          index={markerLabel ? Number(markerLabel) : undefined}
          surfaceColor="transparent"
        />
      </View>
    );
  }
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
  if (role === 'user' || variant === 'user')
    return (
      <View
        cssInterop={false}
        accessible
        accessibilityLabel="Vị trí hiện tại của bạn"
        style={styles.user}
      />
    );
  const letter =
    markerLabel === ''
      ? ''
      : role === 'origin'
        ? markerLabel === 'Đ'
          ? 'Đ'
          : 'A'
        : role === 'destination'
          ? markerLabel === 'T'
            ? 'T'
            : 'B'
          : (markerLabel ?? '');
  const label = title ?? (role === 'origin' ? 'Điểm đón' : 'Điểm đến');
  const Icon =
    icon === 'rest' ? Coffee : icon === 'pickup' ? UserRound : icon === 'dropoff' ? Flag : null;
  const compact = markerLabel === '' && !Icon;
  return (
    <View
      cssInterop={false}
      accessible
      accessibilityLabel={letter ? `${letter}: ${label}` : label}
      style={[styles.pin, compact && styles.compactPin]}
    >
      <View
        cssInterop={false}
        style={[
          styles.letter,
          compact && styles.compactHead,
          role === 'origin'
            ? styles.originHead
            : role === 'destination'
              ? styles.destinationHead
              : styles.waypointHead,
          color ? { backgroundColor: color } : undefined,
        ]}
      >
        {Icon ? (
          <Icon size={16} color={colors.white} strokeWidth={2.5} />
        ) : (
          <Text cssInterop={false} style={styles.letterText}>
            {letter}
          </Text>
        )}
      </View>
      <View
        cssInterop={false}
        style={[
          styles.tip,
          compact && styles.compactTip,
          role === 'origin'
            ? styles.originTip
            : role === 'destination'
              ? styles.destinationTip
              : styles.waypointTip,
          color ? { borderTopColor: color } : undefined,
        ]}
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
  pin: { width: 28, height: 36, alignItems: 'center' },
  compactPin: { width: 22, height: 32 },
  compactHead: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5 },
  compactTip: { borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 12 },
  letter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  waypointHead: { backgroundColor: colors.warning },
  waypointTip: { borderTopColor: colors.warning },
  originHead: { backgroundColor: colors.primary },
  destinationHead: { backgroundColor: colors.danger },
  letterText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  tip: {
    width: 0,
    height: 0,
    marginTop: -2,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  originTip: { borderTopColor: colors.primary },
  destinationTip: { borderTopColor: colors.danger },
  user: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.info,
    borderWidth: 3,
    borderColor: colors.white,
  },
});
