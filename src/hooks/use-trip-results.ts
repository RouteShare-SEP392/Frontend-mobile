import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { useTripSearchStore } from '@/stores/use-search-store';
import { useFareEstimate } from '@/hooks/use-fare-estimate';
import { mockSearchTrips, TripResult } from '@/mocks/search-trips-mock';
import { formatShortDay, toLocalDateTime } from '@/lib/format-date';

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

  // Mock search — one Apollo query keyed by the search params once the API exists.
  const results = useMemo(
    () => mockSearchTrips(origin, departureDate, fixedTime),
    [origin, departureDate, fixedTime],
  );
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
