import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import {
  MY_UPCOMING_BOOKINGS_QUERY,
  MY_TRIP_PENDING_BOOKING_COUNTS_QUERY,
} from '@/graphql/queries/booking.queries';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import type { BookingApi } from '@/types/booking-api';
import type { PublishedTrip } from '@/types/published-trip';
import { selectUpcomingTrips } from '@/lib/home-upcoming';
import { useTabRevisitRefresh } from './use-tab-revisit-refresh';

export function useHomeSummary() {
  const [now, setNow] = useState(Date.now);
  const bookings = useQuery<{ myUpcomingBookings: BookingApi[] }>(MY_UPCOMING_BOOKINGS_QUERY, {
    fetchPolicy: 'cache-and-network',
  });
  const trips = useQuery<{ myPublishedTrips: PublishedTrip[] }>(MY_PUBLISHED_TRIPS_QUERY, {
    variables: { status: 'PUBLISHED' },
    fetchPolicy: 'cache-and-network',
  });
  const hasDriverTrips = !!trips.data?.myPublishedTrips.length;
  const counts = useQuery<{ myTripPendingBookingCounts: { tripId: string; count: number }[] }>(
    MY_TRIP_PENDING_BOOKING_COUNTS_QUERY,
    { skip: !hasDriverTrips, fetchPolicy: 'cache-and-network' },
  );
  const refetchBookings = bookings.refetch;
  const refetchTrips = trips.refetch;
  const refetchCounts = counts.refetch;
  const refresh = useCallback(
    () =>
      Promise.all([
        refetchBookings(),
        refetchTrips(),
        ...(hasDriverTrips ? [refetchCounts()] : []),
      ]),
    [refetchBookings, refetchTrips, refetchCounts, hasDriverTrips],
  );
  useTabRevisitRefresh(() => {
    setNow(Date.now());
    if (!bookings.loading) void refetchBookings().catch(() => {});
    if (!trips.loading) void refetchTrips().catch(() => {});
    if (hasDriverTrips && !counts.loading) void refetchCounts().catch(() => {});
  });
  useFocusEffect(
    useCallback(() => {
      const update = () => {
        setNow(Date.now());
        void refresh().catch(() => {});
      };
      const timer = setInterval(() => setNow(Date.now()), 30000);
      const listener = AppState.addEventListener('change', (state) => {
        if (state === 'active') update();
      });
      return () => {
        clearInterval(timer);
        listener.remove();
      };
    }, [refresh]),
  );
  const byTrip = counts.data
    ? Object.fromEntries(
        counts.data.myTripPendingBookingCounts.map((row) => [row.tripId, row.count]),
      )
    : undefined;
  const upcoming = selectUpcomingTrips(
    bookings.data?.myUpcomingBookings ?? [],
    trips.data?.myPublishedTrips ?? [],
    byTrip,
    now,
  );
  return {
    upcomingTrips: upcoming.slice(0, 2),
    hasMore: upcoming.length > 2,
    loading: bookings.loading || trips.loading,
    error: bookings.error || trips.error || counts.error,
    refresh,
  };
}
