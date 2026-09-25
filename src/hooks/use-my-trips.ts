import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { useBookingsStore } from '@/stores/use-bookings-store';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import { PublishedTrip } from '@/types/published-trip';

export type MyTripsTab = 'upcoming' | 'history';

interface MyPublishedTripsData {
  myPublishedTrips: PublishedTrip[];
}

export function useMyTrips() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MyTripsTab>('upcoming');
  const upcoming = useBookingsStore((state) => state.upcoming);
  const history = useBookingsStore((state) => state.history);

  // Trips the user published as a driver — real data from the backend.
  const { data, loading, error, refetch } = useQuery<MyPublishedTripsData>(
    MY_PUBLISHED_TRIPS_QUERY,
    { fetchPolicy: 'cache-and-network' },
  );
  const allPublishedTrips = data?.myPublishedTrips ?? [];
  const publishedTrips = allPublishedTrips.filter((trip) =>
    activeTab === 'upcoming'
      ? trip.status === 'PUBLISHED' || trip.status === 'IN_PROGRESS'
      : trip.status === 'COMPLETED' || trip.status === 'CANCELLED',
  );

  const openChat = useCallback(
    (conversationId: string) =>
      router.push({ pathname: '/chat/[id]', params: { id: conversationId } }),
    [router],
  );

  const openSearch = useCallback(() => router.push('/search'), [router]);

  const openPublish = useCallback(() => router.push('/(tabs)/publish'), [router]);

  const openBooking = useCallback(
    (bookingId: string) => router.push({ pathname: '/booking/[id]', params: { id: bookingId } }),
    [router],
  );

  const openPublishedTrip = useCallback(
    (tripId: string) => router.push({ pathname: '/published-trip-detail', params: { id: tripId } }),
    [router],
  );

  return {
    activeTab,
    setActiveTab,
    // Mock — will be one Apollo query per tab.
    bookings: activeTab === 'upcoming' ? upcoming : history,
    publishedTrips,
    publishedTripsLoading: loading && allPublishedTrips.length === 0,
    publishedTripsError: error,
    refetchPublishedTrips: refetch,
    openChat,
    openBooking,
    openSearch,
    openPublish,
    openPublishedTrip,
  };
}
