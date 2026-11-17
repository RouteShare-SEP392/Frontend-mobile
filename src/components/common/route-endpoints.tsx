import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RouteMarker } from './route-marker';
import { colors } from '@/theme/colors';

export function RouteEndpoints({
  origin,
  destination,
  intermediateStops = [],
  originHint,
  destinationHint,
  originTime,
  destinationTime,
  destinationTimeHint,
  passenger = false,
  smallOriginDot = false,
  numberOfLines = 2,
}: {
  origin: string;
  destination: string;
  intermediateStops?: {
    label: string;
    hint?: string | null;
  }[];
  /** Secondary line under the name, e.g. the area of a generic place name. */
  originHint?: string | null;
  destinationHint?: string | null;
  originTime?: string | null;
  destinationTime?: string | null;
  destinationTimeHint?: string | null;
  passenger?: boolean;
  smallOriginDot?: boolean;
  numberOfLines?: number;
}) {
  const hasTimeCol = Boolean(originTime || destinationTime);
  type RouteRow = [
    string,
    string | null | undefined,
    string | null | undefined,
    string | null | undefined,
  ];
  const rows: RouteRow[] = [
    [origin, originHint, originTime, undefined],
    ...intermediateStops.map((stop): RouteRow => [stop.label, stop.hint, undefined, undefined]),
    [destination, destinationHint, destinationTime, destinationTimeHint],
  ];
  return (
    <View cssInterop={false}>
      {rows.map(([label, hint, time, timeHint], index) => (
        <View cssInterop={false} key={index} style={[styles.row, index === 0 && styles.first]}>
          {index < rows.length - 1 && (
            <View
              cssInterop={false}
              pointerEvents="none"
              style={[styles.connector, hasTimeCol && styles.connectorWithTime]}
            />
          )}
          {hasTimeCol ? (
            <View cssInterop={false} style={styles.timeCol}>
              {time ? (
                <Text cssInterop={false} style={styles.timeText}>
                  {time}
                </Text>
              ) : null}
              {timeHint ? (
                <Text cssInterop={false} style={styles.timeHint}>
                  {timeHint}
                </Text>
              ) : null}
            </View>
          ) : null}
          <RouteMarker
            kind={
              index === 0
                ? passenger && !smallOriginDot
                  ? 'pickup'
                  : 'origin'
                : index === rows.length - 1
                  ? 'destination'
                  : 'rest'
            }
            smallRest={index > 0 && index < rows.length - 1}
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
  connectorWithTime: {
    left: 69.5,
  },
  text: { flex: 1, paddingTop: 2 },
  label: { color: colors.text, fontSize: 14, lineHeight: 20 },
  hint: { color: colors.textSecondary, fontSize: 12, lineHeight: 16 },
  timeCol: { width: 48, alignItems: 'flex-start', paddingTop: 1 },
  timeText: { color: colors.text, fontSize: 16, fontWeight: '700', lineHeight: 21 },
  timeHint: { color: colors.textSecondary, fontSize: 11, lineHeight: 14 },
});
