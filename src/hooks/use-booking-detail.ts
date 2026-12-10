import { useCallback, useEffect, useState } from 'react';
import { Alert, AppState } from 'react-native';
import { useMutation, useQuery } from '@apollo/client/react';
import { useFocusEffect, useIsFocused, useRouter } from 'expo-router';
import { useAuth } from '@/context/auth.context';
import { CANCEL_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { clearBoardingCodes } from '@/lib/boarding-code-cache';
import { useTripSearchStore } from '@/stores/use-search-store';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';

/** Manages booking detail polling, boarding code cleanup, cancellation, and replacement trip navigation. */
export function useBookingDetail(id?: string) {
  const router = useRouter();
  const { user } = useAuth();
  const focused = useIsFocused();
  const visible = useScreenVisible();
  const [showCancel, setShowCancel] = useState(false);
  const [now, setNow] = useState(Date.now);

  const { data, loading, error, refetch } = useQuery<{ booking: BookingApi }>(BOOKING_QUERY, {
    variables: { id },
    skip: !id || !visible,
    fetchPolicy: 'cache-and-network',
  });

  const [cancel, { loading: cancelling }] = useMutation<{ cancelBooking: BookingApi }>(
    CANCEL_BOOKING_MUTATION,
  );

  const booking = data?.booking;
  const historical =
    !!booking &&
    (!!booking.alightedAt ||
      ['COMPLETED', 'CANCELLED', 'EXPIRED', 'REJECTED'].includes(booking.status));

  const { data: tripData } = useQuery<{ tripDetail: TripDetail }>(TRIP_DETAIL_QUERY, {
    variables: { id: booking?.tripId },
    skip: !booking?.tripId || !visible,
    fetchPolicy: 'cache-and-network',
  });

  const isDriverOfTrip =
    !!user?.id && !!tripData?.tripDetail?.driver?.id && tripData.tripDetail.driver.id === user.id;

  // Drivers must never view the passenger booking detail screen; redirect to their published trip.
  useEffect(() => {
    if (isDriverOfTrip && booking?.tripId) {
      router.replace({ pathname: '/published-trip-detail', params: { id: booking.tripId } });
    }
  }, [isDriverOfTrip, booking?.tripId, router]);

  useFocusEffect(
    useCallback(() => {
      if (id && visible) void refetch().catch(() => {});
    }, [id, refetch, visible]),
  );

  useEffect(() => {
    if (
      !focused ||
      !booking ||
      !['PENDING', 'CONFIRMED'].includes(booking.status) ||
      booking.alightedAt
    ) {
      return;
    }

    const timer = setInterval(() => {
      setNow(Date.now());
      if (AppState.currentState === 'active') void refetch().catch(() => {});
    }, 15000);

    const deadlineMs = booking.expiresAt ? Date.parse(booking.expiresAt) - Date.now() : -1;
    const deadlineTimer =
      deadlineMs > 0
        ? setTimeout(() => {
            setNow(Date.now());
            void refetch().catch(() => {});
          }, deadlineMs + 1000)
        : null;

    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refetch().catch(() => {});
    });

    return () => {
      clearInterval(timer);
      if (deadlineTimer) clearTimeout(deadlineTimer);
      appState.remove();
    };
  }, [booking, focused, refetch]);

  useEffect(() => {
    if (
      user &&
      booking &&
      (booking.boardedAt ||
        ['CANCELLED', 'EXPIRED', 'REJECTED', 'COMPLETED'].includes(booking.status))
    ) {
      void clearBoardingCodes(user.id, booking.id);
    }
  }, [user, booking]);

  const confirmCancel = async (explanation: string) => {
    if (!booking || cancelling) return;
    try {
      await cancel({ variables: { id: booking.id, explanation: explanation.trim() || undefined } });
      setShowCancel(false);
      await refetch();
    } catch {
      Alert.alert(
        'Chưa hủy được',
        'Trạng thái đã thay đổi hoặc kết nối gặp lỗi. Vui lòng thử lại.',
      );
      void refetch().catch(() => {});
    }
  };

  const openReplacementTrip = () => {
    if (!booking?.replacementTripId) return;
    if (
      booking.pickupLatitude != null &&
      booking.pickupLongitude != null &&
      booking.dropoffLatitude != null &&
      booking.dropoffLongitude != null
    ) {
      const search = useTripSearchStore.getState();
      search.setOrigin({
        label: booking.pickupMeetingLabel || 'Điểm đón trên tuyến',
        latitude: booking.pickupLatitude,
        longitude: booking.pickupLongitude,
      });
      search.setDestination({
        label: booking.dropoffMeetingLabel || 'Điểm trả trên tuyến',
        latitude: booking.dropoffLatitude,
        longitude: booking.dropoffLongitude,
      });
      search.setSeatsNeeded(booking.seatsBooked);
    }
    router.push({
      pathname: '/published-trip-detail',
      params: { id: booking.replacementTripId },
    });
  };

  const canCancel =
    !!booking &&
    !booking.boardedAt &&
    (booking.status === 'CONFIRMED' ||
      (booking.status === 'PENDING' &&
        now < Date.parse(booking.expiresAt || booking.plannedPickupTime)));

  return {
    booking,
    trip: tripData?.tripDetail,
    isDriverOfTrip,
    loading,
    error,
    refetch,
    historical,
    showCancel,
    setShowCancel,
    cancelling,
    confirmCancel,
    canCancel,
    openReplacementTrip,
    currentUserId: user?.id,
  };
}
