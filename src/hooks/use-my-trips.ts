import { useCallback, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { useBookingsStore } from '@/stores/use-bookings-store';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import type { PublishedTrip } from '@/types/published-trip';
import { groupTripDays, organizeMyTrips, type MyTripSection } from '@/lib/my-trip-list';
import { tripDayOptions, vietnamDayKey } from '@/lib/trip-calendar';

export type MyTripsTab = 'today' | 'upcoming';
interface MyPublishedTripsData {
  myPublishedTrips: PublishedTrip[];
}

export function useMyTrips(mode: 'active' | 'history' = 'active') {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MyTripsTab>('today');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);
  const upcoming = useBookingsStore((state) => state.upcoming);
  const history = useBookingsStore((state) => state.history);
  const { data, loading, error, refetch } = useQuery<MyPublishedTripsData>(
    MY_PUBLISHED_TRIPS_QUERY,
    {
      fetchPolicy: 'cache-and-network',
      notifyOnNetworkStatusChange: true,
    },
  );
  useFocusEffect(
    useCallback(() => {
      const refreshClock = () => setNow(Date.now());
      refreshClock();
      void refetch().catch(() => {});
      const timer = setInterval(refreshClock, 60000);
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') {
          refreshClock();
          void refetch().catch(() => {});
        }
      });
      return () => {
        clearInterval(timer);
        subscription.remove();
      };
    }, [refetch]),
  );
  const lists = useMemo(
    () => organizeMyTrips(data?.myPublishedTrips ?? [], [...upcoming, ...history], now),
    [data, upcoming, history, now],
  );
  const days = tripDayOptions(now);
  const effectiveDay = days.slice(1).some((day) => day.key === selectedDay) ? selectedDay : null;
  const sections: MyTripSection[] =
    mode === 'history'
      ? groupTripDays(lists.history)
      : activeTab === 'today'
        ? [
            ...(lists.ongoing.length ? [{ title: 'Đang diễn ra', data: lists.ongoing }] : []),
            ...(lists.today.length ? [{ title: days[0].label, data: lists.today }] : []),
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
  const openSearch = useCallback(() => router.push('/search'), [router]);
  const openPublish = useCallback(() => router.push('/(tabs)/publish'), [router]);
  const refresh = useCallback(async () => {
    setNow(Date.now());
    await refetch();
  }, [refetch]);
  return {
    activeTab,
    setActiveTab,
    selectedDay: effectiveDay,
    setSelectedDay,
    days,
    sections,
    todayCount: lists.today.length + lists.ongoing.length,
    upcomingCount: lists.upcoming.length,
    loading,
    error,
    refresh,
    openChat,
    openBooking,
    openPublishedTrip,
    openSearch,
    openPublish,
  };
}
