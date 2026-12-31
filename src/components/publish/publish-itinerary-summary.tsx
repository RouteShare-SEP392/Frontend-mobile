import { meetingModeLabel } from '@/lib/booking-point-policy';
import { ItineraryTimeline } from '@/components/common/itinerary-timeline';
import { VehicleCard } from '@/components/common/vehicle-summary';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { usePublishTrip } from '@/hooks/use-publish-trip';
import { formatVietnamDisplayDate } from '@/lib/trip-calendar';

import { colors } from '@/theme/colors';
export function PublishItinerarySummary({
  wizard: w,
  embedded = false,
}: {
  wizard: ReturnType<typeof usePublishTrip>;
  embedded?: boolean;
}) {
  return (
    <>
      <Text className="text-primary font-semibold py-2">
        Đón trả · {meetingModeLabel(w.bookingPointPolicy)}
      </Text>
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
        embedded={embedded}
      />
    </>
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
  const date = formatVietnamDisplayDate(stops[0]?.departureIso);
  return (
    <View cssInterop={false} style={[styles.card, embedded && { padding: 0, borderWidth: 0 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Lịch trình dự kiến</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <ItineraryTimeline
        points={points.map((point, i) => ({
          ...stops[i],
          label: point?.label ?? '',
          error: i > 0 && i < points.length - 1 ? waypointErrors?.[i - 1] : undefined,
        }))}
      />
      <VehicleCard
        photoRight
        type={vehicleType}
        photoUrl={photoUrl}
        label={vehicle}
        details={plate}
        trailing={
          !embedded && (
            <Text cssInterop={false} style={styles.hint}>
              {seats} ghế ·{' '}
              {
                {
                  NO_LUGGAGE: 'Không hành lý',
                  SMALL: 'Balo nhỏ',
                  MEDIUM: 'Vali vừa',
                  LARGE: 'Vali lớn',
                }[luggage]
              }
              {distanceKm != null && ` · ${distanceKm.toFixed(1)} km`}
            </Text>
          )
        }
      />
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
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
    alignItems: 'center',
  },
  date: { color: colors.textSecondary, fontSize: 13 },

  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  hint: { color: colors.textSecondary, fontSize: 12 },
});
