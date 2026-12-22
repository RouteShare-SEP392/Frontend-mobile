import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RouteMarker } from './route-marker';
import { itineraryLabels } from '@/lib/booking-address-display';
import { formatVietnamTimeHm, formatVietnamDisplayDate } from '@/lib/trip-calendar';
import { colors } from '@/theme/colors';

type Point = {
  label: string;
  arrivalIso?: string | null;
  departureIso?: string | null;
  time?: string | null;
  hint?: string | null;
  error?: string | null;
};
export function ItineraryTimeline({
  points,
  passenger = false,
}: {
  points: Point[];
  passenger?: boolean;
}) {
  const labels = itineraryLabels(points.map((p) => p.label));
  return (
    <View>
      {points.map((p, i) => {
        const last = i === points.length - 1;
        const full = p.label.trim();
        const address = i === 0 || last ? full : labels[i];
        // Split only on address separators, keeping hyphenated street numbers intact.
        const separator = (i === 0 || last ? /,\s*/ : /,\s*|\s+[-–—]\s+(?=\d)/).exec(address);
        const name = separator ? address.slice(0, separator.index) : address;
        const detail = separator ? address.slice(separator.index + separator[0].length) : '';
        const stamp = i === 0 ? p.departureIso : p.arrivalIso;
        const time = p.time ?? formatVietnamTimeHm(stamp);
        const day = formatVietnamDisplayDate(stamp);
        const previous = points[i - 1];
        const previousDay = formatVietnamDisplayDate(
          previous?.departureIso || previous?.arrivalIso,
        );
        const wait =
          i > 0 && !last && !p.error && p.departureIso && p.arrivalIso
            ? Math.round((Date.parse(p.departureIso) - Date.parse(p.arrivalIso)) / 60000)
            : 0;
        const departureDay = formatVietnamDisplayDate(p.departureIso);
        return (
          <View key={i} style={[styles.row, !last && styles.spacedRow]}>
            <View style={{ width: 24, alignItems: 'center' }}>
              {!last && <View style={styles.connector} />}
              <RouteMarker
                kind={i === 0 ? (passenger ? 'pickup' : 'origin') : last ? 'destination' : 'rest'}
                index={i}
              />
            </View>
            <View style={styles.flex}>
              <View style={styles.heading}>
                <Text style={styles.label}>{name || 'Chưa có địa chỉ'}</Text>
                {time ? <Text style={styles.time}>{time}</Text> : null}
              </View>
              {detail ? <Text style={styles.detail}>{detail}</Text> : null}
              {day && previousDay && day !== previousDay ? (
                <Text style={styles.date}>{day}</Text>
              ) : null}
              {wait > 0 && (
                <Text style={styles.hint}>
                  Dừng {wait} phút · Rời {formatVietnamTimeHm(p.departureIso)}
                  {departureDay !== day ? ', ' + departureDay : ''}
                </Text>
              )}
              {p.hint ? <Text style={styles.hint}>{p.hint}</Text> : null}
              {p.error ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {p.error}
                </Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, position: 'relative' },
  spacedRow: { marginBottom: 18 },
  connector: {
    position: 'absolute',
    left: 11,
    top: 12,
    bottom: -28,
    width: 2,
    backgroundColor: colors.primaryBorder,
  },
  flex: { flex: 1, gap: 4 },
  date: { color: colors.textSecondary, fontSize: 13 },
  time: {
    textAlign: 'right',
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    color: colors.primary,
  },

  heading: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  detail: { color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
  label: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 21, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 12 },
  hint: { color: colors.textSecondary, fontSize: 12 },
});
