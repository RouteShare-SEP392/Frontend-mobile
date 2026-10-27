import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { MY_ACTIVE_TRIPS_QUERY } from '@/graphql/queries/active-trip.queries';
import type { ActiveTripView } from '@/types/active-trip';

/** Empty lists are discovered by entry/foreground or push, never by a timer. */
export function useActiveTripsHome() {
  const { user } = useAuth();
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      setForeground(state === 'active');
    });
    return () => listener.remove();
  }, []);
  const enabled = !!user && focused && foreground;
  const query = useQuery<{ myActiveTrips: ActiveTripView[] }>(MY_ACTIVE_TRIPS_QUERY, {
    skip: !enabled,
    fetchPolicy: 'no-cache',
  });
  const trips = query.data?.myActiveTrips?.filter((trip) => trip.viewerId === user?.id) ?? [];
  const hasTrips = trips.length > 0;
  const driverTrips = trips.filter((trip) => trip.role === 'DRIVER').length;
  const passengerTrips = trips.filter((trip) => trip.role === 'PASSENGER').length;
  useEffect(() => {
    if (__DEV__ && enabled)
      console.info('[ActiveTripsHome]', { policy: 'active-only', driverTrips, passengerTrips });
  }, [enabled, driverTrips, passengerTrips]);
  const { refetch, loading, error } = query;
  useEffect(() => {
    if (!enabled || !hasTrips || loading || error) return;
    const timer = setInterval(() => void refetch().catch(() => {}), 15_000);
    return () => clearInterval(timer);
  }, [enabled, hasTrips, loading, error, refetch]);
  return { ...query, trips };
}
