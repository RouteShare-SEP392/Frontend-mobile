import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useTripSearchStore } from '@/stores/use-search-store';
import type { MyBooking } from '@/types/booking';

export function useRebookTrip() {
  const router = useRouter();
  return useCallback(
    (route: NonNullable<MyBooking['rebookRoute']>) => {
      useTripSearchStore.getState().reset();
      useTripSearchStore.setState(route);
      router.push('/search');
    },
    [router],
  );
}
