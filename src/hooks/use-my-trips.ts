import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { MOCK_BOOKING_HISTORY, MOCK_UPCOMING_BOOKINGS } from '@/mocks/booking-mock-data';

export type MyTripsTab = 'upcoming' | 'history';

export function useMyTrips() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MyTripsTab>('upcoming');

  const openChat = useCallback(
    (conversationId: string) =>
      router.push({ pathname: '/chat/[id]', params: { id: conversationId } }),
    [router],
  );

  const openSearch = useCallback(() => router.push('/search'), [router]);

  return {
    activeTab,
    setActiveTab,
    // Mock — will be one Apollo query per tab.
    bookings: activeTab === 'upcoming' ? MOCK_UPCOMING_BOOKINGS : MOCK_BOOKING_HISTORY,
    openChat,
    openSearch,
  };
}
