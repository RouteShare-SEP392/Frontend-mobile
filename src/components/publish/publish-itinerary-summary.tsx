import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { colors } from '@/theme/colors';
export function PublishItinerarySummary({
  wizard: w,
}: {
  wizard: ReturnType<typeof usePublishTrip>;
}) {
  const points = [w.origin, ...w.waypoints.map((p) => p.location), w.destination];
  return (
    <View cssInterop={false} style={styles.card}>
      <Text cssInterop={false} style={styles.title}>
        Lịch trình dự kiến
      </Text>
      {points.map((point, i) => {
        const stop = w.schedule.stops[i];
        const last = i === points.length - 1;
        return (
          <View cssInterop={false} key={i} style={styles.row}>
            <View
              cssInterop={false}
              style={[
                styles.badge,
                {
                  backgroundColor: i === 0 ? colors.primary : last ? colors.danger : colors.warning,
                },
              ]}
            >
              <Text cssInterop={false} style={styles.letter}>
                {i === 0 ? 'A' : last ? 'B' : i}
              </Text>
            </View>
            <View cssInterop={false} style={styles.flex}>
              <Text cssInterop={false} style={styles.label}>
                {point?.label}
              </Text>
              {stop && (
                <Text cssInterop={false} style={styles.hint}>
                  {i === 0 ? 'Xuất phát' : 'Đến'}:{' '}
                  {formatVietnamTimestamp(i === 0 ? stop.departureIso : stop.arrivalIso)}
                </Text>
              )}
              {stop && i > 0 && !last && !w.schedule.waypointErrors?.[i - 1] && (
                <Text cssInterop={false} style={styles.hint}>
                  Rời: {formatVietnamTimestamp(stop.departureIso)} · nghỉ{' '}
                  {Math.round(
                    (Date.parse(stop.departureIso) - Date.parse(stop.arrivalIso)) / 60000,
                  )}{' '}
                  phút
                </Text>
              )}
              {i > 0 && !last && w.schedule.waypointErrors?.[i - 1] && (
                <Text cssInterop={false} accessibilityRole="alert" style={styles.error}>
                  {w.schedule.waypointErrors[i - 1]}
                </Text>
              )}
            </View>
          </View>
        );
      })}
      <Text cssInterop={false} style={styles.hint}>
        Giờ đến đã tính các khoảng nghỉ; có thể thay đổi theo giao thông thực tế.
      </Text>
      <Text cssInterop={false} style={styles.hint}>
        {w.selectedVehicle?.make} {w.selectedVehicle?.model} · {w.selectedVehicle?.plateNumber}
      </Text>
      <Text cssInterop={false} style={styles.hint}>
        {w.seatsOffered} ghế trống ·{' '}
        {
          { NO_LUGGAGE: 'Không hành lý', SMALL: 'Balo nhỏ', MEDIUM: 'Vali vừa', LARGE: 'Vali lớn' }[
            w.luggageAllowed
          ]
        }{' '}
        · {w.routeData?.distanceKm.toFixed(1)} km
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1, gap: 4 },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: { color: colors.white, fontWeight: '700', fontSize: 12 },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  label: { color: colors.text, fontSize: 13, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 12 },
  hint: { color: colors.textSecondary, fontSize: 12 },
});
