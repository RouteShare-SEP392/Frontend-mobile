import { RouteMarker } from '@/components/common/route-marker';
import { VehicleThumb } from '@/components/common/vehicle-summary';
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { formatVietnamTimeHm, formatVietnamDisplayDate } from '@/lib/trip-calendar';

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
  const labels = points.map((p) => p?.label.trim() ?? '');
  const city = labels[0]?.split(',').at(-1)?.trim();
  const cityKey = (value: string) =>
    value
      .toLocaleLowerCase('vi')
      .replace(/^(thành phố|tỉnh|tp\.?)\s*/, '')
      .replace(/[. ]/g, '')
      .replace(/^hcm$/, 'hồchíminh');
  const common =
    city &&
    labels.every(
      (label) => label.includes(',') && cityKey(label.split(',').at(-1)!.trim()) === cityKey(city),
    );
  const date = formatVietnamDisplayDate(stops[0]?.departureIso);
  const [failed, setFailed] = React.useState<string>();
  return (
    <View cssInterop={false} style={[styles.card, embedded && { padding: 0, borderWidth: 0 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Lịch trình dự kiến</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <View>
        {points.map((_, i) => {
          const stop = stops[i];
          const last = i === points.length - 1;
          const iso = i === 0 ? stop?.departureIso : stop?.arrivalIso;
          const day = formatVietnamDisplayDate(iso);
          const wait =
            stop && i > 0 && !last && !waypointErrors?.[i - 1]
              ? Math.round((Date.parse(stop.departureIso) - Date.parse(stop.arrivalIso)) / 60000)
              : 0;
          const nextDay = wait > 0 && formatVietnamDisplayDate(stop.departureIso) !== day;
          const label = common ? labels[i].slice(0, labels[i].lastIndexOf(',')).trim() : labels[i];
          return (
            <View key={i} style={[styles.row, !last && styles.spacedRow]}>
              <Text style={styles.time}>{formatVietnamTimeHm(iso)}</Text>
              <View style={{ width: 24, alignItems: 'center' }}>
                {!last && <View style={styles.connector} />}
                <RouteMarker kind={i === 0 ? 'origin' : last ? 'destination' : 'rest'} index={i} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.label}>{label}</Text>
                {i > 0 && day && day !== formatVietnamDisplayDate(stops[i - 1]?.departureIso) && (
                  <Text style={styles.date}>{day}</Text>
                )}
                {wait > 0 && (
                  <Text style={styles.hint}>
                    Dừng {wait} phút · Rời {formatVietnamTimeHm(stop.departureIso)}
                    {nextDay ? ', ' + formatVietnamDisplayDate(stop.departureIso) : ''}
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
      <View style={styles.vehicleDetails}>
        <VehicleThumb type={vehicleType} width={54} height={48} bare />
        <View style={styles.flex}>
          <Text style={styles.label}>{vehicle}</Text>
          <Text style={styles.hint}>{plate}</Text>
          {!embedded && (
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
          )}
        </View>
        {photoUrl && failed !== photoUrl && (
          <Image
            source={{ uri: photoUrl }}
            accessibilityLabel={'Ảnh xe ' + vehicle}
            onError={() => setFailed(photoUrl)}
            style={{ width: '26%', aspectRatio: 1.35, borderRadius: 10 }}
            resizeMode="cover"
          />
        )}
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
  spacedRow: { marginBottom: 16 },
  connector: {
    position: 'absolute',
    left: 11.5,
    top: 12,
    bottom: -28,
    width: 1,
    backgroundColor: colors.primaryBorder,
  },
  flex: { flex: 1, gap: 4 },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
    alignItems: 'center',
  },
  date: { color: colors.textSecondary, fontSize: 13 },
  time: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'], color: colors.primary },
  vehicleDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 12,
    gap: 10,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  label: { color: colors.text, fontSize: 14, lineHeight: 21, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 12 },
  hint: { color: colors.textSecondary, fontSize: 12 },
});
