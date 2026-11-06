import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RouteMarker } from './route-marker';
import { colors } from '@/theme/colors';

export function RouteEndpoints({
  origin,
  destination,
  passenger = false,
  numberOfLines = 2,
}: {
  origin: string;
  destination: string;
  passenger?: boolean;
  numberOfLines?: number;
}) {
  return (
    <View cssInterop={false}>
      {[origin, destination].map((label, index) => (
        <View cssInterop={false} key={index} style={[styles.row, index === 0 && styles.first]}>
          {index === 0 && <View cssInterop={false} pointerEvents="none" style={styles.connector} />}
          <RouteMarker
            kind={index === 0 ? (passenger ? 'pickup' : 'origin') : 'destination'}
            surfaceColor="transparent"
          />
          <Text
            cssInterop={false}
            accessibilityLabel={label}
            numberOfLines={numberOfLines}
            style={styles.label}
          >
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 24, gap: 10 },
  first: { paddingBottom: 8 },
  connector: {
    position: 'absolute',
    left: 11.5,
    top: 18,
    bottom: -10,
    width: 1,
    backgroundColor: colors.borderStrong,
  },
  label: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 20, paddingTop: 2 },
});
