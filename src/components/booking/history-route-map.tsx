import React, { useMemo } from 'react';
import { Alert, Linking, Pressable, Text, View } from 'react-native';
import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import type { GoongMapMarker } from '@/components/map/goong-map.types';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { savedBookingSegment, storedTripMap } from '@/lib/stored-trip-itinerary';
import { bookingRests } from '@/lib/booking-rests';
import { colors } from '@/theme/colors';

export function HistoryRouteMap({
  booking,
  trip,
  interactive = false,
}: {
  booking: BookingApi;
  trip?: TripDetail;
  interactive?: boolean;
}) {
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
        title: booking.pickupMeetingLabel || 'Điểm đón trên tuyến',
      },
      {
        id: 'dropoff',
        latitude: Number(booking.dropoffLatitude),
        longitude: Number(booking.dropoffLongitude),
        role: 'destination',
        variant: 'pin',
        label: '',
        color: colors.danger,
        title: booking.dropoffMeetingLabel || 'Điểm trả trên tuyến',
      },
      ...bookingRests(
        trip?.stops ?? [],
        booking.plannedPickupTime,
        booking.plannedDropoffTime,
        booking,
      ).map((stop) => ({
        id: stop.id,
        latitude: Number(stop.latitude),
        longitude: Number(stop.longitude),
        role: 'waypoint' as const,
        variant: 'rest-dot' as const,
        label: '',
        color: colors.warning,
        title: stop.stopName || stop.stopAddress,
      })),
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
  const segment = useMemo(() => {
    const pickup = markers.find((marker) => marker.id === 'pickup');
    const dropoff = markers.find((marker) => marker.id === 'dropoff');
    return saved && pickup && dropoff
      ? savedBookingSegment(saved.route.polyline, pickup, dropoff)
      : [];
  }, [markers, saved]);
  if (!markers.length)
    return <Text className="px-4 pt-4 text-sm text-muted">Chưa có tọa độ cho chặng này.</Text>;
  return (
    <View>
      <GoongInteractiveMap
        height={200}
        center={markers[0]}
        markers={markers}
        polyline={segment}
        contextPolyline={saved?.route.polyline}
        routeColor={colors.primary}
        fitPoints={markers}
        locationEnabled={false}
        showMapControls={false}
        interactive={interactive}
        fitPadding={{ top: 32, bottom: 32, left: 32, right: 32 }}
      />
      {!interactive && (
        <View className="flex-row flex-wrap gap-x-4 px-4">
          {markers
            .filter(
              (marker) =>
                (marker.id === 'pickup' && !booking.pickupMeetingLabel) ||
                (marker.id === 'dropoff' && !booking.dropoffMeetingLabel),
            )
            .map((marker) => (
              <Pressable
                key={marker.id}
                accessibilityRole="button"
                className="min-h-11 justify-center"
                onPress={() => {
                  const query = encodeURIComponent(`${marker.latitude},${marker.longitude}`);
                  void Linking.openURL(
                    `https://www.google.com/maps/search/?api=1&query=${query}`,
                  ).catch(() => Alert.alert('Không mở được Google Maps.'));
                }}
              >
                <Text className="text-sm font-semibold text-primary">
                  {marker.id === 'pickup' ? 'Xem ghim đón' : 'Xem ghim trả'}
                </Text>
              </Pressable>
            ))}
        </View>
      )}
    </View>
  );
}
