import { RouteMarker } from '@/components/common/route-marker';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { orderedTripStops, type ScheduledTripStop } from '@/lib/stored-trip-itinerary';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { colors } from '@/theme/colors';
function time(value?: string | null) {
  return value && Number.isFinite(Date.parse(value))
    ? formatVietnamTimestamp(value)
    : 'Chưa có giờ dự kiến';
}
export function TripItinerary({
  stops,
  title = 'Lộ trình đã đăng',
  restOnly = false,
  embedded = false,
}: {
  stops: ScheduledTripStop[];
  title?: string;
  restOnly?: boolean;
  embedded?: boolean;
}) {
  const ordered = orderedTripStops(stops);
  return (
    <View cssInterop={false} style={embedded ? { gap: 12 } : styles.card}>
      {!embedded && (
        <Text cssInterop={false} style={styles.title}>
          {title}
        </Text>
      )}
      {ordered.length === 0 && (
        <Text cssInterop={false} style={styles.hint}>
          Không có điểm nghỉ đã lên lịch trên chặng này.
        </Text>
      )}
      <View cssInterop={false}>
        {ordered.map((stop, i) => {
          const rest = stop.stopType === 'INTERMEDIATE_STOP';
          const arrival = Date.parse(stop.plannedArrivalTime ?? ''),
            departure = Date.parse(stop.plannedDepartureTime ?? '');
          const minutes =
            Number.isFinite(arrival) && Number.isFinite(departure) && departure >= arrival
              ? Math.round((departure - arrival) / 60000)
              : null;
          return (
            <View
              cssInterop={false}
              key={stop.id}
              style={[styles.row, i < ordered.length - 1 && styles.spacedRow]}
            >
              {i < ordered.length - 1 && <View cssInterop={false} style={styles.connector} />}
              <RouteMarker
                kind={rest ? 'rest' : stop.stopType === 'ORIGIN' ? 'origin' : 'destination'}
                index={restOnly ? i + 1 : stop.sequenceOrder}
              />
              <View cssInterop={false} style={styles.flex}>
                <Text cssInterop={false} style={styles.label}>
                  {stop.stopName || stop.stopAddress}
                </Text>
                {stop.stopAddress && stop.stopAddress !== stop.stopName && (
                  <Text cssInterop={false} style={styles.hint}>
                    {stop.stopAddress}
                  </Text>
                )}
                <Text cssInterop={false} style={styles.hint}>
                  {stop.stopType === 'ORIGIN' ? 'Xuất phát' : 'Đến dự kiến'}:{' '}
                  {time(
                    stop.stopType === 'ORIGIN'
                      ? stop.plannedDepartureTime
                      : stop.plannedArrivalTime,
                  )}
                </Text>
                {rest && (
                  <Text cssInterop={false} style={styles.hint}>
                    Rời: {time(stop.plannedDepartureTime)}
                    {minutes !== null ? ` · nghỉ ${minutes} phút` : ''}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
      <Text cssInterop={false} style={styles.hint}>
        Giờ dự kiến đã tính các khoảng nghỉ theo lịch tài xế.
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 14,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', gap: 10, position: 'relative' },
  spacedRow: { paddingBottom: 16 },
  connector: {
    position: 'absolute',
    left: 11.5,
    top: 12,
    bottom: -12,
    width: 1,
    backgroundColor: colors.primaryBorder,
  },
  flex: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  label: { color: colors.text, fontSize: 13, fontWeight: '600' },
  hint: { color: colors.textSecondary, fontSize: 11 },
});
