import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useBookingsStore } from '@/stores/use-bookings-store';

export type MyTripsTab = 'upcoming' | 'history';

export function useMyTrips() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MyTripsTab>('upcoming');
  const upcoming = useBookingsStore((state) => state.upcoming);
  const history = useBookingsStore((state) => state.history);

  const openChat = useCallback(
    (conversationId: string) =>
      router.push({ pathname: '/chat/[id]', params: { id: conversationId } }),
    [router],
  );

  const openSearch = useCallback(() => router.push('/search'), [router]);

  const openBooking = useCallback(
    (bookingId: string) => router.push({ pathname: '/booking/[id]', params: { id: bookingId } }),
    [router],
  );

  return {
    activeTab,
    setActiveTab,
    // Mock — will be one Apollo query per tab.
    bookings: activeTab === 'upcoming' ? upcoming : history,
    openChat,
    openBooking,
    openSearch,
  };
}
