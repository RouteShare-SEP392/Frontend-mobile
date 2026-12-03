import { RouteMarker } from '@/components/common/route-marker';
import { VehicleThumb } from '@/components/common/vehicle-summary';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { formatVietnamTimestamp } from '@/lib/publish-trip-schedule';
import { colors } from '@/theme/colors';
export function PublishItinerarySummary({
  wizard: w,
  embedded = false,
}: {
  wizard: ReturnType<typeof usePublishTrip>;
  embedded?: boolean;
}) {
  return (
    <PublishItineraryCard
      points={[w.origin, ...w.waypoints.map((p) => p.location), w.destination]}
      stops={w.schedule.stops}
      waypointErrors={w.schedule.waypointErrors}
      vehicle={[w.selectedVehicle?.make, w.selectedVehicle?.model].filter(Boolean).join(' ')}
      plate={w.selectedVehicle?.plateNumber}
      photoUrl={w.selectedVehicle?.photoUrl}
      vehicleType={w.selectedVehicle?.vehicleType}
      seats={w.seatsOffered}
      luggage={w.luggageAllowed}
      distanceKm={w.routeData?.distanceKm}
      embedded={embedded}
    />
  );
}

export function PublishItineraryCard({
  points,
  stops,
  waypointErrors,
  vehicle,
  plate,
  photoUrl,
  vehicleType,
  seats,
  luggage,
  distanceKm,
  embedded = false,
}: {
  points: ({ label: string } | null | undefined)[];
  stops: { arrivalIso: string; departureIso: string }[];
  waypointErrors?: ReturnType<typeof usePublishTrip>['schedule']['waypointErrors'];
  vehicle: string;
  plate?: string;
  photoUrl?: string | null;
  vehicleType?: string;
  seats: number;
  luggage: ReturnType<typeof usePublishTrip>['luggageAllowed'];
  distanceKm?: number;
  embedded?: boolean;
}) {
  return (
    <View cssInterop={false} style={[styles.card, embedded && { padding: 0, borderWidth: 0 }]}>
      <Text cssInterop={false} style={styles.title}>
        Lịch trình dự kiến
      </Text>
      <View cssInterop={false}>
        {points.map((point, i) => {
          const stop = stops[i];
          const last = i === points.length - 1;
          return (
            <View cssInterop={false} key={i} style={[styles.row, !last && styles.spacedRow]}>
              {!last && <View cssInterop={false} style={styles.connector} />}
              <RouteMarker kind={i === 0 ? 'origin' : last ? 'destination' : 'rest'} index={i} />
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
                {stop && i > 0 && !last && !waypointErrors?.[i - 1] && (
                  <Text cssInterop={false} style={styles.hint}>
                    Rời: {formatVietnamTimestamp(stop.departureIso)} · nghỉ{' '}
                    {Math.round(
                      (Date.parse(stop.departureIso) - Date.parse(stop.arrivalIso)) / 60000,
                    )}{' '}
                    phút
                  </Text>
                )}
                {i > 0 && !last && waypointErrors?.[i - 1] && (
                  <Text cssInterop={false} accessibilityRole="alert" style={styles.error}>
                    {waypointErrors[i - 1]}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>
      <Text cssInterop={false} style={styles.hint}>
        Đã bao gồm thời gian nghỉ, thời gian thực tế có thể bị thay đổi.
      </Text>
      <View cssInterop={false} style={styles.vehicleDetails}>
        <View cssInterop={false} style={styles.vehicleRow}>
          {vehicleType && (
            <VehicleThumb
              type={vehicleType}
              photoUrl={photoUrl}
              width={72}
              height={54}
              label={vehicle}
              bare
            />
          )}
          <View cssInterop={false} style={styles.flex}>
            <Text cssInterop={false} style={[styles.hint, styles.vehicleName]}>
              {vehicle}
            </Text>
            {plate && (
              <Text cssInterop={false} style={styles.hint}>
                {plate}
              </Text>
            )}
          </View>
        </View>
        <Text cssInterop={false} style={styles.hint}>
          {seats} ghế trống ·{' '}
          {
            {
              NO_LUGGAGE: 'Không hành lý',
              SMALL: 'Balo nhỏ',
              MEDIUM: 'Vali vừa',
              LARGE: 'Vali lớn',
            }[luggage]
          }{' '}
          {distanceKm != null && ` · ${distanceKm.toFixed(1)} km`}
        </Text>
      </View>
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
  row: { flexDirection: 'row', gap: 10, position: 'relative' },
  spacedRow: { paddingBottom: 18 },
  connector: {
    position: 'absolute',
    left: 11.5,
    top: 12,
    bottom: -12,
    width: 1,
    backgroundColor: colors.primaryBorder,
  },
  flex: { flex: 1, gap: 4 },
  vehicleDetails: {
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingTop: 16,
  },
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  vehicleName: { flexShrink: 1, color: colors.text, fontSize: 14, fontWeight: '600' },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  label: { color: colors.text, fontSize: 13, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 12 },
  hint: { color: colors.textSecondary, fontSize: 12 },
});
