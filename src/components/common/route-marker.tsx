import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { colors } from '@/theme/colors';

export function RouteMarker({
  kind,
  index,
  surfaceColor = colors.white,
}: {
  kind: 'origin' | 'destination' | 'rest' | 'pickup';
  index?: number;
  surfaceColor?: string;
}) {
  return (
    <View cssInterop={false} style={[styles.marker, { backgroundColor: surfaceColor }]}>
      {kind === 'origin' ? (
        <View cssInterop={false} style={styles.origin} />
      ) : kind === 'destination' || kind === 'pickup' ? (
        <MapPin
          size={22}
          color={kind === 'pickup' ? colors.primary : colors.danger}
          fill={kind === 'pickup' ? colors.primary : colors.danger}
          stroke={kind === 'pickup' ? colors.primary : colors.danger}
          strokeWidth={1.5}
        />
      ) : (
        <View cssInterop={false} style={styles.rest}>
          <Text cssInterop={false} style={styles.number}>
            {index}
          </Text>
        </View>
      )}
      {(kind === 'destination' || kind === 'pickup') && (
        <View cssInterop={false} style={styles.pinCenter} />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  origin: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },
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
