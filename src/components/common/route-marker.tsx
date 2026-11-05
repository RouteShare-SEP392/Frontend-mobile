import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CircleDot, MapPin } from 'lucide-react-native';
import { colors } from '@/theme/colors';

export function RouteMarker({
  kind,
  index,
  surfaceColor = colors.white,
}: {
  kind: 'origin' | 'destination' | 'rest';
  index?: number;
  surfaceColor?: string;
}) {
  return (
    <View cssInterop={false} style={[styles.marker, { backgroundColor: surfaceColor }]}>
      {kind === 'origin' ? (
        <CircleDot size={22} color={colors.primary} />
      ) : kind === 'destination' ? (
        <MapPin
          size={26}
          color={colors.danger}
          fill={colors.danger}
          stroke={colors.danger}
          strokeWidth={1.5}
        />
      ) : (
        <View cssInterop={false} style={styles.rest}>
          <Text cssInterop={false} style={styles.number}>
            {index}
          </Text>
        </View>
      )}
      {kind === 'destination' && <View cssInterop={false} style={styles.pinCenter} />}
    </View>
  );
}
const styles = StyleSheet.create({
  pinCenter: {
    position: 'absolute',
    top: 7,
    left: 9,
    width: 6,
    height: 6,
    borderRadius: 3,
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
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.warning,
  },
  number: { color: colors.white, fontSize: 12, fontWeight: '700' },
});
