import { useCallback, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import {
  MY_BOOKINGS_QUERY,
  MY_TRIP_PENDING_BOOKING_COUNTS_QUERY,
} from '@/graphql/queries/booking.queries';
import type { BookingApi, CursorPage } from '@/types/booking-api';
import { useRebookTrip } from '@/hooks/use-rebook-trip';
import { toMyBooking } from '@/lib/booking-list-adapter';
import { appendPage } from '@/lib/booking-pagination';
import type { PublishedTrip } from '@/types/published-trip';
import { groupTripDays, organizeMyTrips, type MyTripSection } from '@/lib/my-trip-list';
import { tripDayOptions, vietnamDayKey } from '@/lib/trip-calendar';
import { useTripSearchStore } from '@/stores/use-search-store';
import { useTabRevisitRefresh } from './use-tab-revisit-refresh';

export type MyTripsTab = 'today' | 'upcoming';
interface MyPublishedTripsData {
  myPublishedTrips: PublishedTrip[];
}

export function useMyTrips(mode: 'active' | 'history' = 'active') {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MyTripsTab>('today');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);
  const { data, loading, error, refetch } = useQuery<MyPublishedTripsData>(
    MY_PUBLISHED_TRIPS_QUERY,
    {
      fetchPolicy: 'cache-and-network',
      notifyOnNetworkStatusChange: true,
    },
  );
  const {
    data: bookingData,
    loading: bookingLoading,
    error: bookingError,
    refetch: refetchBookings,
    fetchMore: fetchMoreBookings,
  } = useQuery<{ myBookings: CursorPage<BookingApi> }>(MY_BOOKINGS_QUERY, {
    variables: { scope: 'PASSENGER', first: 100 },
    fetchPolicy: 'cache-and-network',
  });
  const {
    data: countData,
    loading: countsLoading,
    error: countsError,
    refetch: refetchCounts,
  } = useQuery<{
    myTripPendingBookingCounts: { tripId: string; count: number }[];
  }>(MY_TRIP_PENDING_BOOKING_COUNTS_QUERY, { fetchPolicy: 'cache-and-network' });
  const pendingCountByTrip = useMemo(
    () =>
      Object.fromEntries(
        (countData?.myTripPendingBookingCounts ?? []).map((row) => [row.tripId, row.count]),
      ),
    [countData],
  );
  useTabRevisitRefresh(() => {
    setNow(Date.now());
    if (!loading) void refetch().catch(() => {});
    if (!bookingLoading) void refetchBookings().catch(() => {});
    if (!countsLoading) void refetchCounts().catch(() => {});
  });
  useFocusEffect(
    useCallback(() => {
      const refreshClock = () => setNow(Date.now());
      const timer = setInterval(refreshClock, 60000);
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') {
          refreshClock();
          void refetch().catch(() => {});
          void refetchBookings().catch(() => {});
          void refetchCounts().catch(() => {});
        }
      });
      return () => {
        clearInterval(timer);
        subscription.remove();
      };
    }, [refetch, refetchBookings, refetchCounts]),
  );
  const lists = useMemo(
    () =>
      organizeMyTrips(
        data?.myPublishedTrips ?? [],
        (bookingData?.myBookings.items ?? []).map(toMyBooking),
        now,
      ),
    [data, bookingData, now],
  );
  const days = tripDayOptions(now);
  const upcomingCounts = new Map<string, number>();
  for (const item of lists.upcoming) {
    const day = vietnamDayKey(item.departureAt);
    upcomingCounts.set(day, (upcomingCounts.get(day) ?? 0) + 1);
  }
  const effectiveDay = days.slice(1).some((day) => day.key === selectedDay) ? selectedDay : null;
  const sections: MyTripSection[] =
    mode === 'history'
      ? groupTripDays(lists.history)
      : activeTab === 'today'
        ? [
            ...(lists.ongoing.length ? [{ title: 'Đang diễn ra', data: lists.ongoing }] : []),
            ...(lists.today.length ? [{ title: 'Hôm nay', data: lists.today }] : []),
          ]
        : groupTripDays(
            lists.upcoming.filter(
              (item) => !effectiveDay || vietnamDayKey(item.departureAt) === effectiveDay,
            ),
          );
  const openChat = useCallback(
    (id: string) => router.push({ pathname: '/chat/[id]', params: { id } }),
    [router],
  );
  const openBooking = useCallback(
    (id: string) => router.push({ pathname: '/booking/[id]', params: { id } }),
    [router],
  );
  const openPublishedTrip = useCallback(
    (id: string) => router.push({ pathname: '/published-trip-detail', params: { id } }),
    [router],
  );
  const openSearch = useCallback(() => {
    useTripSearchStore.getState().reset();
    router.push('/search');
  }, [router]);
  const rebook = useRebookTrip();
  const openPublish = useCallback(() => router.push('/publish'), [router]);
  const refresh = useCallback(async () => {
    setNow(Date.now());
    await Promise.all([refetch(), refetchBookings(), refetchCounts()]);
  }, [refetch, refetchBookings, refetchCounts]);
  const loadMoreBookings = useCallback(async () => {
    const page = bookingData?.myBookings;
    if (!page?.hasNextPage || !page.endCursor) return;
    await fetchMoreBookings({
      variables: { after: page.endCursor },
      updateQuery: (previous, { fetchMoreResult }) =>
        fetchMoreResult
          ? { ...previous, myBookings: appendPage(previous.myBookings, fetchMoreResult.myBookings) }
          : previous,
    });
  }, [bookingData, fetchMoreBookings]);
  return {
    activeTab,
    setActiveTab,
    selectedDay: effectiveDay,
    setSelectedDay,
    days,
    sections,
    upcomingCounts,
    pendingCountByTrip,
    todayCount: lists.today.length + lists.ongoing.length,
    upcomingCount: lists.upcoming.length,
    loading: loading || bookingLoading,
    initialLoading: (loading && !data) || (bookingLoading && !bookingData),
    error: error || bookingError || countsError,
    refresh,
    loadMoreBookings,
    openChat,
    openBooking,
    openPublishedTrip,
    openSearch,
    rebook,
    openPublish,
  };
}
