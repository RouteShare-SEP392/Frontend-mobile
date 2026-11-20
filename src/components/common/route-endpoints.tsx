import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { RouteMarker } from './route-marker';
import { colors } from '@/theme/colors';

export function RouteEndpoints({
  origin,
  destination,
  originHint,
  destinationHint,
  originTime,
  destinationTime,
  destinationTimeHint,
  passenger = false,
  timeline = false,
  smallOriginDot = false,
  numberOfLines = 2,
  hintNumberOfLines = 1,
  stops = [],
  maxStops = 2,
}: {
  origin: string;
  destination: string;
  /** Secondary line under the name, e.g. the area of a generic place name. */
  originHint?: string | null;
  destinationHint?: string | null;
  originTime?: string | null;
  destinationTime?: string | null;
  destinationTimeHint?: string | null;
  passenger?: boolean;
  /** Circle endpoints and a dotted connector for saved booking details. */
  timeline?: boolean;
  smallOriginDot?: boolean;
  numberOfLines?: number;
  hintNumberOfLines?: number;
  /** Rest stops in route order, drawn between the two endpoints on the same connector. */
  stops?: { label: string; hint?: string | null }[];
  /** Rest stops shown before collapsing the rest into "+N điểm nghỉ khác". */
  maxStops?: number;
}) {
  const hasTimeCol = Boolean(originTime || destinationTime);
  type Row = {
    kind: 'start' | 'rest' | 'more' | 'end';
    label: string;
    hint?: string | null;
    time?: string | null;
    timeHint?: string | null;
    index?: number;
  };
  const shown = stops.slice(0, maxStops);
  const hidden = stops.length - shown.length;
  const rows: Row[] = [
    { kind: 'start', label: origin, hint: originHint, time: originTime },
    ...shown.map((stop, i): Row => ({ kind: 'rest', ...stop, index: i + 1 })),
    ...(hidden > 0 ? [{ kind: 'more', label: `+${hidden} điểm nghỉ khác` } as Row] : []),
    {
      kind: 'end',
      label: destination,
      hint: destinationHint,
      time: destinationTime,
      timeHint: destinationTimeHint,
    },
  ];
  return (
    <View cssInterop={false}>
      {rows.map(({ kind, label, hint, time, timeHint, index: restIndex }, index) => (
        <View
          cssInterop={false}
          key={index}
          style={[
            styles.row,
            index < rows.length - 1 && (timeline ? styles.timelineSpacing : styles.first),
          ]}
        >
          {index < rows.length - 1 &&
            (timeline ? (
              <View
                cssInterop={false}
                pointerEvents="none"
                style={[styles.dottedConnector, hasTimeCol && styles.dottedConnectorWithTime]}
              >
                <Svg width={4} height="100%">
                  <Line
                    x1={2}
                    x2={2}
                    y1={2}
                    y2="100%"
                    stroke={colors.borderStrong}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeDasharray="1 6"
                  />
                </Svg>
              </View>
            ) : (
              <View
                cssInterop={false}
                pointerEvents="none"
                style={[styles.connector, hasTimeCol && styles.connectorWithTime]}
              />
            ))}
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
          {kind === 'rest' || kind === 'more' ? (
            <View cssInterop={false} style={styles.restMarker}>
              <View cssInterop={false} style={styles.restDot} />
            </View>
          ) : timeline ? (
            <View cssInterop={false} style={styles.restMarker}>
              <View
                cssInterop={false}
                style={[
                  styles.timelineDot,
                  { backgroundColor: kind === 'start' ? colors.primary : colors.danger },
                ]}
              >
                <View cssInterop={false} style={styles.timelineDotCenter} />
              </View>
            </View>
          ) : (
            <RouteMarker
              kind={
                kind === 'start'
                  ? passenger && !smallOriginDot
                    ? 'pickup'
                    : 'origin'
                  : 'destination'
              }
              smallDot={smallOriginDot && kind === 'start'}
              surfaceColor="transparent"
            />
          )}
          <View cssInterop={false} style={styles.text}>
            <Text
              cssInterop={false}
              accessibilityLabel={
                kind === 'rest'
                  ? `Điểm nghỉ ${restIndex}: ${label}`
                  : hint
                    ? `${label}, ${hint}`
                    : (label ?? undefined)
              }
              numberOfLines={kind === 'rest' || kind === 'more' ? 1 : numberOfLines}
              style={kind === 'rest' || kind === 'more' ? styles.restLabel : styles.label}
            >
              {label}
            </Text>
            {hint ? (
              <Text
                cssInterop={false}
                numberOfLines={hintNumberOfLines}
                style={[styles.hint, timeline && styles.timelineHint]}
              >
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
  timelineSpacing: { paddingBottom: 14 },
  dottedConnector: { position: 'absolute', left: 10, top: 22, bottom: -2, width: 4 },
  dottedConnectorWithTime: { left: 68 },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotCenter: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.white },
  timelineHint: { marginTop: 4, lineHeight: 19 },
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
  restLabel: { color: colors.textSecondary, fontSize: 13, lineHeight: 20 },
  restMarker: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  restDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.warning },
  hint: { color: colors.textSecondary, fontSize: 12, lineHeight: 16 },
  timeCol: { width: 48, alignItems: 'flex-start', paddingTop: 1 },
  timeText: { color: colors.text, fontSize: 16, fontWeight: '700', lineHeight: 21 },
  timeHint: { color: colors.textSecondary, fontSize: 11, lineHeight: 14 },
});
