import { useCallback, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { useBookingsStore } from '@/stores/use-bookings-store';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import { MY_BOOKINGS_QUERY } from '@/graphql/queries/booking.queries';
import type { PublishedTrip } from '@/types/published-trip';
import type { MyBooking } from '@/types/booking';
import { groupTripDays, organizeMyTrips, type MyTripSection } from '@/lib/my-trip-list';
import { tripDayOptions, vietnamDayKey } from '@/lib/trip-calendar';

export type MyTripsTab = 'today' | 'upcoming';
interface MyPublishedTripsData {
  myPublishedTrips: PublishedTrip[];
}
interface MyBookingsData {
  myBookings: {
    id: string;
    bookingCode: string;
    tripId: string;
    seatsBooked: number;
    totalAmount: number;
    status: any;
    myRating?: number | null;
    createdAt: string;
    trip: {
      id: string;
      departureTime: string;
      estimatedArrivalTime: string;
      status: string;
      driver: { fullName: string; phone?: string; avatarUrl?: string };
      vehicle?: { make: string; model: string; plateNumber: string; color: string };
    };
    pickupStop?: { stopName: string; stopAddress: string };
    dropoffStop?: { stopName: string; stopAddress: string };
  }[];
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
  const { data: bookingsData, refetch: refetchBookings } = useQuery<MyBookingsData>(
    MY_BOOKINGS_QUERY,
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
      void refetchBookings().catch(() => {});
      const timer = setInterval(refreshClock, 60000);
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') {
          refreshClock();
          void refetch().catch(() => {});
          void refetchBookings().catch(() => {});
        }
      });
      return () => {
        clearInterval(timer);
        subscription.remove();
      };
    }, [refetch, refetchBookings]),
  );

  const realBookings: MyBooking[] = useMemo(() => {
    return (bookingsData?.myBookings ?? []).map((b) => {
      const driverName = b.trip?.driver?.fullName || 'Tài xế';
      const initials =
        driverName
          .split(' ')
          .map((p: string) => p[0])
          .slice(-2)
          .join('')
          .toUpperCase() || 'TX';

      return {
        id: b.id,
        tripCode: b.bookingCode,
        departureAt: b.trip.departureTime,
        status: b.status,
        originLabel: b.pickupStop?.stopName || b.pickupStop?.stopAddress || 'Điểm đón',
        destinationLabel: b.dropoffStop?.stopName || b.dropoffStop?.stopAddress || 'Điểm trả',
        driver: {
          id: b.trip?.driver?.fullName || '',
          name: driverName,
          initials,
          rating: 5.0,
          vehicleLabel: b.trip?.vehicle
            ? `${b.trip.vehicle.make} ${b.trip.vehicle.model}`
            : 'Phương tiện',
          vehiclePlate: b.trip?.vehicle?.plateNumber || '',
        },
        seats: b.seatsBooked,
        totalPrice: Number(b.totalAmount ?? 0),
        myRating: b.myRating ?? undefined,
      };
    });
  }, [bookingsData]);

  const lists = useMemo(() => {
    const bookings = bookingsData ? realBookings : [...upcoming, ...history];
    return organizeMyTrips(data?.myPublishedTrips ?? [], bookings, now);
  }, [data, bookingsData, realBookings, upcoming, history, now]);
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
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const refresh = useCallback(async () => {
    setIsPullRefreshing(true);
    setNow(Date.now());
    try {
      await Promise.all([refetch().catch(() => {}), refetchBookings().catch(() => {})]);
    } finally {
      setIsPullRefreshing(false);
    }
  }, [refetch, refetchBookings]);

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
    isPullRefreshing,
    error,
    refresh,
    openChat,
    openBooking,
    openPublishedTrip,
    openSearch,
    openPublish,
  };
}
