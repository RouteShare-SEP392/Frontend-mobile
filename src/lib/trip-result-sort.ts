import type { TripResult } from '@/types/trip-result';

export type ResultsFilter = 'best' | 'closest' | 'soonest';

type Sortable = Pick<
  TripResult,
  'id' | 'isBestMatch' | 'departureAt' | 'pickupWalk' | 'dropoffWalk' | 'dropoffAccessDistanceKm'
> & {
  nearestPickup: Pick<TripResult['nearestPickup'], 'distanceKm'>;
};

export function sortTripResults<T extends Sortable>(
  results: readonly T[],
  filter: ResultsFilter,
  requestedAt: Date,
): T[] {
  // Keep a missing route distinct from a measured short approach.
  const access = (meters: number | undefined, km: number | undefined) =>
    meters ?? (km != null && km < 0.005 ? 0 : Infinity);
  const pickupDistance = (t: T) => access(t.pickupWalk?.meters, t.nearestPickup.distanceKm);
  const total = (t: T) =>
    pickupDistance(t) + access(t.dropoffWalk?.meters, t.dropoffAccessDistanceKm);
  const direct = (t: T) => t.nearestPickup.distanceKm + (t.dropoffAccessDistanceKm ?? Infinity);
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
        const distance =
          pickupDistance(a.trip) - pickupDistance(b.trip) ||
          a.trip.nearestPickup.distanceKm - b.trip.nearestPickup.distanceKm;
        if (distance) return distance;
      }
      return (
        a.offset - b.offset ||
        (filter === 'best'
          ? total(a.trip) - total(b.trip) || direct(a.trip) - direct(b.trip)
          : 0) ||
        a.pickup - b.pickup ||
        a.trip.id.localeCompare(b.trip.id)
      );
    })
    .map(({ trip }) => trip);
}
