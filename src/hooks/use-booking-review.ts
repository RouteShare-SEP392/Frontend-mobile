import { useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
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

function bookingInput(preview: BookingPreviewApi, clientRequestId: string) {
  return {
    clientRequestId,
    tripId: preview.tripId,
    acceptedPickupTime: preview.plannedPickupTime,
    acceptedRepeatPassengerDiscountPercent: preview.repeatPassengerDiscountPercent || undefined,
    pickup: { latitude: preview.pickupLatitude, longitude: preview.pickupLongitude },
    pickupLabel: preview.pickupLabel,
    pickupTripLegId: preview.pickupTripLegId,
    pickupFraction: preview.pickupFraction,
    dropoff: { latitude: preview.dropoffLatitude, longitude: preview.dropoffLongitude },
    dropoffLabel: preview.dropoffLabel,
    dropoffTripLegId: preview.dropoffTripLegId,
    dropoffFraction: preview.dropoffFraction,
    seatsBooked: preview.seatsBooked,
  };
}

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
  const retryInput = useRef<ReturnType<typeof bookingInput> | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [unknownOutcome, setUnknownOutcome] = useState(false);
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
  const acceptedDiscount = preview?.repeatPassengerDiscountPercent || undefined;
  const signature = useMemo(
    () => JSON.stringify([tripId, pickup, dropoff, seats, acceptedPickupTime, acceptedDiscount]),
    [tripId, pickup, dropoff, seats, acceptedPickupTime, acceptedDiscount],
  );

  const submit = async () => {
    if (submitting || (!preview && !retryInput.current)) return;
    if (!retryInput.current && preview) {
      const key = requestKeyForDraft(requestKey.current, signature, Crypto.randomUUID);
      requestKey.current = key;
      retryInput.current = bookingInput(preview, key.id);
    }
    const input = retryInput.current;
    if (!input) return;
    setSubmitting(true);
    try {
      const result = await create({
        variables: {
          input,
        },
      });
      const id = result.data?.createBooking.id;
      if (!id) throw new Error('missing booking');
      retryInput.current = null;
      router.dismissTo('/(tabs)');
      router.push({ pathname: '/booking/[id]', params: { id } });
    } catch (cause) {
      if (
        CombinedGraphQLErrors.is(cause) &&
        cause.errors.some((item) => item.message.startsWith('Ưu đãi đã thay đổi.'))
      ) {
        retryInput.current = null;
        setUnknownOutcome(false);
        Alert.alert('Ưu đãi đã thay đổi', 'Vui lòng kiểm tra giá mới và xác nhận lại.');
        void refetch().catch(() => undefined);
      } else if (
        CombinedGraphQLErrors.is(cause) &&
        cause.errors.every((item) => item.extensions?.code !== 'INTERNAL_SERVER_ERROR')
      ) {
        retryInput.current = null;
        setUnknownOutcome(false);
        Alert.alert('Chưa gửi được yêu cầu', cause.errors[0]?.message);
        void refetch().catch(() => undefined);
      } else {
        setUnknownOutcome(true);
        Alert.alert('Chưa xác nhận được kết quả đặt chuyến');
      }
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
    unknownOutcome,
    loading,
    error,
    refetch,
    submit,
    tripLoading,
    tripError,
    refetchTrip,
  };
}
