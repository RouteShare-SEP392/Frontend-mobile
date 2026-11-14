import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RouteMarker } from './route-marker';
import { colors } from '@/theme/colors';

export function RouteEndpoints({
  origin,
  destination,
  originHint,
  destinationHint,
  passenger = false,
  smallOriginDot = false,
  numberOfLines = 2,
}: {
  origin: string;
  destination: string;
  /** Secondary line under the name, e.g. the area of a generic place name. */
  originHint?: string | null;
  destinationHint?: string | null;
  passenger?: boolean;
  smallOriginDot?: boolean;
  numberOfLines?: number;
}) {
  return (
    <View cssInterop={false}>
      {[
        [origin, originHint],
        [destination, destinationHint],
      ].map(([label, hint], index) => (
        <View cssInterop={false} key={index} style={[styles.row, index === 0 && styles.first]}>
          {index === 0 && <View cssInterop={false} pointerEvents="none" style={styles.connector} />}
          <RouteMarker
            kind={
              index === 0 ? (passenger && !smallOriginDot ? 'pickup' : 'origin') : 'destination'
            }
            smallDot={smallOriginDot && index === 0}
            surfaceColor="transparent"
          />
          <View cssInterop={false} style={styles.text}>
            <Text
              cssInterop={false}
              accessibilityLabel={hint ? `${label}, ${hint}` : (label ?? undefined)}
              numberOfLines={numberOfLines}
              style={styles.label}
            >
              {label}
            </Text>
            {hint ? (
              <Text cssInterop={false} numberOfLines={1} style={styles.hint}>
                {hint}
              </Text>
            ) : null}
          </View>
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
  text: { flex: 1, paddingTop: 2 },
  label: { color: colors.text, fontSize: 14, lineHeight: 20 },
  hint: { color: colors.textSecondary, fontSize: 12, lineHeight: 16 },
});
