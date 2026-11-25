import type { TripResult } from '@/types/trip-result';

export type ResultsFilter = 'best' | 'closest' | 'soonest';

type Sortable = Pick<TripResult, 'id' | 'isBestMatch' | 'departureAt'> & {
  nearestPickup: Pick<TripResult['nearestPickup'], 'distanceKm'>;
};

export function sortTripResults<T extends Sortable>(
  results: readonly T[],
  filter: ResultsFilter,
  requestedAt: Date,
): T[] {
  const target = requestedAt.getTime();
  return results
    .map((trip) => {
      const pickup = Date.parse(trip.departureAt);
      return { trip, pickup, offset: Math.abs(pickup - target) };
    })
    .sort((a, b) => {
      if (filter === 'best') {
        const tier = Number(!!b.trip.isBestMatch) - Number(!!a.trip.isBestMatch);
        if (tier) return tier;
      } else if (filter === 'closest') {
        const distance = a.trip.nearestPickup.distanceKm - b.trip.nearestPickup.distanceKm;
        if (distance) return distance;
      }
      return a.offset - b.offset || a.pickup - b.pickup || a.trip.id.localeCompare(b.trip.id);
    })
    .map(({ trip }) => trip);
}
