import { MapLocation } from '@/constants/map-locations';
import { haversineDistanceMeters } from '@/lib/geo';
import { TripStop } from '@/types/trip';

export function stopDistanceKm(stop: TripStop, point: MapLocation): number {
  return haversineDistanceMeters(stop, point) / 1000;
}

/** Index of the stop closest to `point`, searching stops[from..to] inclusive. */
export function indexOfNearestStop(
  stops: TripStop[],
  point: MapLocation,
  from = 0,
  to = stops.length - 1,
): number {
  let best = from;
  for (let i = from + 1; i <= to; i++) {
    if (stopDistanceKm(stops[i], point) < stopDistanceKm(stops[best], point)) best = i;
  }
  return best;
}
