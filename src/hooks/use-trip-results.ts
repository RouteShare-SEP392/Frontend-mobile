import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { useTripSearchStore } from '@/stores/use-search-store';
import { useFareEstimate } from '@/hooks/use-fare-estimate';
import { mockSearchTrips, TripResult } from '@/mocks/search-trips-mock';
import { formatShortDay, toLocalDateTime } from '@/lib/format-date';
import { SEARCH_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import { SearchTripsInputGql, SearchTripsResponse } from '@/types/trip-search';
import { adaptSearchMatches } from '@/lib/trip-search-adapter';

export type ResultsFilter = 'best' | 'closest' | 'soonest';

/** A departure within this many minutes of the requested time counts as "at your time". */
const MATCH_WINDOW_MIN = 60;

function byDeparture(a: TripResult, b: TripResult): number {
  return a.departureAt.localeCompare(b.departureAt);
}

const SORTERS: Record<ResultsFilter, (a: TripResult, b: TripResult) => number> = {
  best: (a, b) => Number(!!b.isBestMatch) - Number(!!a.isBestMatch) || byDeparture(a, b),
  closest: (a, b) => a.nearestPickup.distanceKm - b.nearestPickup.distanceKm,
  soonest: byDeparture,
};

export function useTripResults() {
  const router = useRouter();
  const origin = useTripSearchStore((state) => state.origin);
  const destination = useTripSearchStore((state) => state.destination);
  const departureDate = useTripSearchStore((state) => state.departureDate);
  const fixedTime = useTripSearchStore((state) => state.fixedTime);
  const seatsNeeded = useTripSearchStore((state) => state.seatsNeeded);
  const fareEstimate = useFareEstimate();

  const [filter, setFilter] = useState<ResultsFilter>('best');

  const requestedAt = useMemo(
    () => toLocalDateTime(departureDate, fixedTime),
    [departureDate, fixedTime],
  );
  const requestedLabel = `${fixedTime} · ${formatShortDay(requestedAt)}`;

  // ── GraphQL SearchTrips query ──────────────────────────────────────────
  const searchInput = useMemo<SearchTripsInputGql>(
    () => ({
      origin: {
        latitude: origin.latitude,
        longitude: origin.longitude,
      },
      destination: {
        latitude: destination.latitude,
        longitude: destination.longitude,
      },
      departureTime: requestedAt.toISOString(),
      seatsNeeded: Math.max(1, seatsNeeded),
      timeWindowMinutes: 180,
      maxPickupRadiusKm: 15,
      maxDropoffRadiusKm: 15,
    }),
    [origin, destination, requestedAt, seatsNeeded],
  );

  const { data, loading, error } = useQuery<SearchTripsResponse, { input: SearchTripsInputGql }>(
    SEARCH_TRIPS_QUERY,
    {
      variables: { input: searchInput },
      fetchPolicy: 'cache-and-network',
    },
  );

  // ── Results: Prefer real GraphQL trips if available; fallback to mock ─────
  const results = useMemo<TripResult[]>(() => {
    if (data?.searchTrips && data.searchTrips.length > 0) {
      return adaptSearchMatches(data.searchTrips);
    }
    return mockSearchTrips(origin, departureDate, fixedTime);
  }, [data, origin, departureDate, fixedTime]);

  const sortedResults = useMemo(() => [...results].sort(SORTERS[filter]), [results, filter]);

  // Honest about time: if nothing leaves near the requested time, say so
  // instead of silently showing trips from another day.
  const hasTripNearRequestedTime = useMemo(
    () =>
      results.some(
        (t) =>
          Math.abs(new Date(t.departureAt).getTime() - requestedAt.getTime()) <=
          MATCH_WINDOW_MIN * 60 * 1000,
      ),
    [results, requestedAt],
  );

  const openTrip = useCallback(
    (tripId: string) => router.push({ pathname: '/trip-detail', params: { tripId } }),
    [router],
  );

  // The search form is the previous screen — editing the search just goes back.
  const editSearch = useCallback(() => router.back(), [router]);

  return {
    loading,
    error,
    origin,
    destination,
    routeLabel: `${origin.label} → ${destination.label}`,
    whenLabel: `${requestedLabel} · ${seatsNeeded} người`,
    requestedAt,
    requestedLabel,
    hasTripNearRequestedTime,
    fareEstimate,
    filter,
    setFilter,
    results: sortedResults,
    openTrip,
    editSearch,
  };
}
