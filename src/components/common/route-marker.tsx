import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ORIGIN_DOT } from '@/lib/route-marker-presentation';

export function RouteMarker({
  kind,
  index,
  compact = false,
  smallDot = false,
  solidDestination = false,
  surfaceColor = colors.white,
  pinColor: customPinColor,
}: {
  kind: 'origin' | 'destination' | 'rest' | 'pickup' | 'rest-pin';
  compact?: boolean;
  smallDot?: boolean;
  solidDestination?: boolean;
  index?: number;
  surfaceColor?: string;
  pinColor?: string;
}) {
  const isPin = kind === 'destination' || kind === 'pickup' || kind === 'rest-pin';
  const outlined = kind === 'destination' && !solidDestination;
  const pinColor =
    customPinColor ??
    (kind === 'rest-pin' ? colors.warning : kind === 'pickup' ? colors.primary : colors.danger);
  return (
    <View
      cssInterop={false}
      style={[styles.marker, compact && styles.compactMarker, { backgroundColor: surfaceColor }]}
    >
      {kind === 'origin' ? (
        <View
          cssInterop={false}
          style={[styles.origin, (compact || smallDot) && styles.compactOrigin]}
        />
      ) : isPin ? (
        <MapPin
          size={compact ? 18 : 22}
          color={pinColor}
          fill={outlined ? 'none' : pinColor}
          stroke={pinColor}
          strokeWidth={outlined ? 2 : 1.5}
        />
      ) : (
        <View cssInterop={false} style={styles.rest}>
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
        isPin &&
        !outlined && (
          <View cssInterop={false} style={[styles.pinCenter, compact && styles.compactPinCenter]} />
        )
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  compactMarker: { width: 18, height: 18 },
  compactOrigin: {
    width: ORIGIN_DOT.compactSize,
    height: ORIGIN_DOT.compactSize,
    borderRadius: ORIGIN_DOT.compactSize / 2,
    borderWidth: ORIGIN_DOT.compactRingWidth,
  },
  compactPinCenter: { top: 5, left: 7 },
  pinNumber: { position: 'absolute', top: 1, color: colors.white, fontSize: 9, fontWeight: '700' },
  origin: {
    width: ORIGIN_DOT.size,
    height: ORIGIN_DOT.size,
    borderRadius: ORIGIN_DOT.size / 2,
    backgroundColor: ORIGIN_DOT.color,
    borderColor: ORIGIN_DOT.ringColor,
    borderWidth: ORIGIN_DOT.ringWidth,
  },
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
  number: { color: colors.white, fontSize: 10, fontWeight: '700' },
});
