import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { colors } from '@/theme/colors';

export function RouteMarker({
  kind,
  index,
  compact = false,
  smallRest = false,
  smallDot = false,
  surfaceColor = colors.white,
}: {
  /** `passenger`: a passenger's own pickup/dropoff on the driver's view (hollow dot). */
  kind: 'origin' | 'destination' | 'rest' | 'pickup' | 'rest-pin' | 'passenger';
  compact?: boolean;
  smallRest?: boolean;
  smallDot?: boolean;
  index?: number;
  surfaceColor?: string;
}) {
  const isPin = kind === 'destination' || kind === 'pickup' || kind === 'rest-pin';
  const pinColor =
    kind === 'rest-pin' ? colors.warning : kind === 'pickup' ? colors.primary : colors.danger;
  return (
    <View
      cssInterop={false}
      style={[styles.marker, compact && styles.compactMarker, { backgroundColor: surfaceColor }]}
    >
      {kind === 'passenger' ? (
        <View cssInterop={false} style={[styles.passenger, compact && styles.compactPassenger]} />
      ) : kind === 'origin' ? (
        <View
          cssInterop={false}
          style={[styles.origin, (compact || smallDot) && styles.compactOrigin]}
        />
      ) : isPin ? (
        <MapPin
          size={compact ? 18 : 22}
          color={pinColor}
          fill={pinColor}
          stroke={pinColor}
          strokeWidth={1.5}
        />
      ) : (
        <View cssInterop={false} style={[styles.rest, smallRest && styles.compactRest]}>
          <Text cssInterop={false} style={styles.number}>
            {index}
          </Text>
        </View>
      )}
      {kind === 'rest-pin' ? (
        <Text cssInterop={false} style={styles.pinNumber}>
          {index}
        </Text>
      ) : (
        isPin && (
          <View cssInterop={false} style={[styles.pinCenter, compact && styles.compactPinCenter]} />
        )
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  compactMarker: { width: 18, height: 18 },
  compactOrigin: { width: 8, height: 8, borderRadius: 4 },
  compactPinCenter: { top: 5, left: 7 },
  pinNumber: { position: 'absolute', top: 1, color: colors.white, fontSize: 9, fontWeight: '700' },
  origin: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  passenger: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
    borderColor: colors.black,
    backgroundColor: colors.white,
  },
  compactPassenger: { width: 11, height: 11, borderRadius: 5.5, borderWidth: 2 },
  pinCenter: {
    position: 'absolute',
    top: 8,
    left: 10,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.white,
  },
  marker: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  rest: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.warning,
  },
  compactRest: { width: 14, height: 14, borderRadius: 7 },
  number: { color: colors.white, fontSize: 10, fontWeight: '700' },
});
