import { useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@apollo/client/react';
import * as Crypto from 'expo-crypto';
import { useTripSearchStore } from '@/stores/use-search-store';
import type { MapLocation } from '@/constants/map-locations';
import type { BookingApi, BookingPreviewApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { BOOKING_PREVIEW_QUERY } from '@/graphql/queries/booking.queries';
import { CREATE_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import { requestKeyForDraft, type RequestKey } from '@/lib/booking-request-key';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useBookingReview() {
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const router = useRouter();
  const searchOrigin = useTripSearchStore((s) => s.origin);
  const searchDestination = useTripSearchStore((s) => s.destination);
  const [pickup] = useState<MapLocation>(
    () => searchOrigin ?? { label: '', latitude: NaN, longitude: NaN },
  );
  const [dropoff] = useState<MapLocation>(
    () => searchDestination ?? { label: '', latitude: NaN, longitude: NaN },
  );
  const [seats] = useState(useTripSearchStore.getState().seatsNeeded);
  const requestKey = useRef<RequestKey | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const validTrip =
    !!tripId &&
    UUID.test(tripId) &&
    Number.isFinite(pickup.latitude) &&
    Number.isFinite(dropoff.latitude);
  const {
    data: tripData,
    loading: tripLoading,
    error: tripError,
    refetch: refetchTrip,
  } = useQuery<{ tripDetail: TripDetail }>(TRIP_DETAIL_QUERY, {
    variables: { id: tripId },
    skip: !validTrip,
    fetchPolicy: 'cache-and-network',
  });
  const previewInput = useMemo(
    () => ({
      tripId,
      pickup: { latitude: pickup.latitude, longitude: pickup.longitude },
      pickupLabel: pickup.label,
      dropoff: { latitude: dropoff.latitude, longitude: dropoff.longitude },
      dropoffLabel: dropoff.label,
      seatsBooked: seats,
    }),
    [tripId, pickup, dropoff, seats],
  );
  const { data, loading, error, refetch } = useQuery<{ bookingPreview: BookingPreviewApi }>(
    BOOKING_PREVIEW_QUERY,
    { variables: { input: previewInput }, skip: !validTrip, fetchPolicy: 'network-only' },
  );
  const [create] = useMutation<{ createBooking: BookingApi }>(CREATE_BOOKING_MUTATION);
  const result = data?.bookingPreview;
  const preview =
    !loading &&
    !error &&
    result &&
    result.tripId === tripId &&
    result.pickupLabel === pickup.label &&
    result.dropoffLabel === dropoff.label &&
    result.requestedPickupLatitude === pickup.latitude &&
    result.requestedPickupLongitude === pickup.longitude &&
    result.requestedDropoffLatitude === dropoff.latitude &&
    result.requestedDropoffLongitude === dropoff.longitude &&
    result.seatsBooked === seats
      ? result
      : null;
  const trip = tripData?.tripDetail;
  const acceptedPickupTime = preview?.plannedPickupTime;
  const signature = useMemo(
    () => JSON.stringify([tripId, pickup, dropoff, seats, acceptedPickupTime]),
    [tripId, pickup, dropoff, seats, acceptedPickupTime],
  );

  const submit = async () => {
    if (!preview || submitting) return;
    const key = requestKeyForDraft(requestKey.current, signature, Crypto.randomUUID);
    requestKey.current = key;
    setSubmitting(true);
    try {
      const result = await create({
        variables: {
          input: {
            clientRequestId: key.id,
            tripId: preview.tripId,
            acceptedPickupTime: preview.plannedPickupTime,
            pickup: { latitude: preview.pickupLatitude, longitude: preview.pickupLongitude },
            pickupLabel: preview.pickupLabel,
            pickupTripLegId: preview.pickupTripLegId,
            pickupFraction: preview.pickupFraction,
            dropoff: { latitude: preview.dropoffLatitude, longitude: preview.dropoffLongitude },
            dropoffLabel: preview.dropoffLabel,
            dropoffTripLegId: preview.dropoffTripLegId,
            dropoffFraction: preview.dropoffFraction,
            seatsBooked: seats,
          },
        },
      });
      const id = result.data?.createBooking.id;
      if (!id) throw new Error('missing booking');
      router.dismissTo('/(tabs)');
      router.push({ pathname: '/booking/[id]', params: { id } });
    } catch {
      Alert.alert(
        'Chưa gửi được yêu cầu',
        'Vui lòng kiểm tra kết nối, xem lại giờ đón và tình trạng ghế trước khi xác nhận lại.',
      );
      void refetch();
    } finally {
      setSubmitting(false);
    }
  };

  return {
    router,
    validTrip,
    trip,
    preview,
    seats,
    pickup,
    dropoff,
    submitting,
    loading,
    error,
    refetch,
    submit,
    tripLoading,
    tripError,
    refetchTrip,
  };
}
