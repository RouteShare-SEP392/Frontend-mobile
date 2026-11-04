import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import type { GoongMapMarker } from '@/components/map/goong-map.types';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { storedTripMap } from '@/lib/stored-trip-itinerary';
import { bookingRests } from '@/lib/booking-rests';
import { colors } from '@/theme/colors';

export function HistoryRouteMap({ booking, trip }: { booking: BookingApi; trip?: TripDetail }) {
  const saved = useMemo(() => (trip ? storedTripMap(trip) : null), [trip]);
  const markers = useMemo(() => {
    const points: GoongMapMarker[] = [
      {
        id: 'pickup',
        latitude: Number(booking.pickupLatitude),
        longitude: Number(booking.pickupLongitude),
        role: 'origin',
        variant: 'pin',
        label: '',
        color: colors.primary,
        title: booking.pickupLabel,
      },
      {
        id: 'dropoff',
        latitude: Number(booking.dropoffLatitude),
        longitude: Number(booking.dropoffLongitude),
        role: 'destination',
        variant: 'pin',
        label: '',
        color: colors.danger,
        title: booking.dropoffLabel,
      },
      ...bookingRests(trip?.stops ?? [], booking.plannedPickupTime, booking.plannedDropoffTime).map(
        (stop) => ({
          id: stop.id,
          latitude: Number(stop.latitude),
          longitude: Number(stop.longitude),
          role: 'waypoint' as const,
          variant: 'pin' as const,
          label: '',
          color: colors.warning,
          title: stop.stopName || stop.stopAddress,
        }),
      ),
    ];
    return points.filter(
      (p) =>
        (p.id !== 'pickup' ||
          (booking.pickupLatitude != null && booking.pickupLongitude != null)) &&
        (p.id !== 'dropoff' ||
          (booking.dropoffLatitude != null && booking.dropoffLongitude != null)) &&
        Number.isFinite(p.latitude) &&
        Number.isFinite(p.longitude) &&
        Math.abs(p.latitude) <= 90 &&
        Math.abs(p.longitude) <= 180,
    );
  }, [booking, trip]);
  if (!markers.length)
    return <Text className="text-muted text-sm">Chưa có tọa độ đã lưu cho chặng này.</Text>;
  return (
    <View className="rounded-2xl overflow-hidden mb-4">
      <GoongInteractiveMap
        height={200}
        center={markers[0]}
        markers={markers}
        contextPolyline={saved?.route.polyline}
        fitPoints={markers}
        locationEnabled={false}
        fitPadding={{ top: 32, bottom: 32, left: 32, right: 32 }}
      />
      <Text className="text-xs text-muted mt-2">
        Điểm đón/trả đã đặt và tuyến dự kiến đã lưu; không phải vệt GPS thực tế.
      </Text>
    </View>
  );
}
