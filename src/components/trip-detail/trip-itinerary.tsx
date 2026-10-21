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
      {ordered.map((stop, i) => {
        const rest = stop.stopType === 'INTERMEDIATE_STOP';
        const arrival = Date.parse(stop.plannedArrivalTime ?? ''),
          departure = Date.parse(stop.plannedDepartureTime ?? '');
        const minutes =
          Number.isFinite(arrival) && Number.isFinite(departure) && departure >= arrival
            ? Math.round((departure - arrival) / 60000)
            : null;
        return (
          <View cssInterop={false} key={stop.id} style={styles.row}>
            <View
              cssInterop={false}
              style={[
                styles.badge,
                {
                  backgroundColor: rest
                    ? colors.warning
                    : stop.stopType === 'ORIGIN'
                      ? colors.primary
                      : colors.danger,
                },
              ]}
            >
              <Text cssInterop={false} style={styles.letter}>
                {rest
                  ? restOnly
                    ? i + 1
                    : stop.sequenceOrder
                  : stop.stopType === 'ORIGIN'
                    ? 'A'
                    : 'B'}
              </Text>
            </View>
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
                  stop.stopType === 'ORIGIN' ? stop.plannedDepartureTime : stop.plannedArrivalTime,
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
  row: { flexDirection: 'row', gap: 10 },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: { color: colors.white, fontSize: 12, fontWeight: '700' },
  flex: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  label: { color: colors.text, fontSize: 13, fontWeight: '600' },
  hint: { color: colors.textSecondary, fontSize: 11 },
});
