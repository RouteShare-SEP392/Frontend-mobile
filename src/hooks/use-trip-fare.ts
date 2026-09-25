import { useCallback, useMemo, useState } from 'react';
import { MOCK_TRIPS } from '@/mocks/trip-mock-data';
import { getMockTripStops } from '@/mocks/trip-stops-mock-data';
import { COST_RATE_PER_KM, estimateFare, farePerSeat } from '@/lib/cost-estimate';
import { haversineDistanceMeters } from '@/lib/geo';
import { useTripSearchStore } from '@/stores/use-search-store';
import { MapLocation } from '@/constants/map-locations';
import { MAX_SEATS } from '@/hooks/use-trip-search';
import { TripStop } from '@/types/trip';

export interface StopOption {
  stop: TripStop;
  /** Straight-line distance from the point the passenger searched with. */
  distanceFromYouKm: number;
  /** Price per seat if this option is chosen (with the other end unchanged). */
  pricePerSeat: number;
}

function distanceKm(stop: TripStop, point: MapLocation): number {
  return haversineDistanceMeters(stop, point) / 1000;
}

function indexOfNearest(stops: TripStop[], point: MapLocation, from: number, to: number): number {
  let best = from;
  for (let i = from + 1; i <= to; i++) {
    if (distanceKm(stops[i], point) < distanceKm(stops[best], point)) best = i;
  }
  return best;
}

/** Mock of the precomputed pricing matrix (from stop → to stop) for this trip. */
function segmentPrice(from: TripStop, to: TripStop): number {
  return farePerSeat(to.distanceFromStartKm - from.distanceFromStartKm);
}

/**
 * Exact fare for ONE trip — only runs when its detail screen is opened.
 * The passenger picks a pickup and drop-off among the driver's stops; each
 * choice has its own price, looked up from the trip's pricing matrix.
 */
export function useTripFare(tripId: string | undefined) {
  const origin = useTripSearchStore((state) => state.origin);
  const destination = useTripSearchStore((state) => state.destination);

  const trip = useMemo(() => MOCK_TRIPS.find((t) => t.id === tripId) ?? MOCK_TRIPS[0], [tripId]);
  const stops = useMemo(() => getMockTripStops(trip.id), [trip.id]);
  const lastIndex = stops.length - 1;

  // Nearest valid drop-off after a given pickup index.
  const bestDropoffAfter = useCallback(
    (pickupIndex: number) => indexOfNearest(stops, destination, pickupIndex + 1, lastIndex),
    [stops, destination, lastIndex],
  );

  // Default: the stops closest to where the passenger searched from / to.
  const [pickupIndex, setPickupIndex] = useState(() =>
    indexOfNearest(stops, origin, 0, lastIndex - 1),
  );
  const [dropoffIndex, setDropoffIndex] = useState(() => bestDropoffAfter(pickupIndex));

  const selectPickup = useCallback(
    (stopId: string) => {
      const index = stops.findIndex((s) => s.id === stopId);
      if (index < 0 || index >= lastIndex) return;
      setPickupIndex(index);
      // A drop-off before (or at) the new pickup is no longer possible.
      if (dropoffIndex <= index) setDropoffIndex(bestDropoffAfter(index));
    },
    [stops, lastIndex, dropoffIndex, bestDropoffAfter],
  );

  const selectDropoff = useCallback(
    (stopId: string) => {
      const index = stops.findIndex((s) => s.id === stopId);
      if (index > pickupIndex) setDropoffIndex(index);
    },
    [stops, pickupIndex],
  );

  const pickup = stops[pickupIndex];
  const dropoff = stops[dropoffIndex];

  const pickupOptions = useMemo<StopOption[]>(
    () =>
      stops.slice(0, lastIndex).map((stop, i) => ({
        stop,
        distanceFromYouKm: distanceKm(stop, origin),
        pricePerSeat: segmentPrice(
          stop,
          stops[dropoffIndex > i ? dropoffIndex : bestDropoffAfter(i)],
        ),
      })),
    [stops, lastIndex, origin, dropoffIndex, bestDropoffAfter],
  );

  const dropoffOptions = useMemo<StopOption[]>(
    () =>
      stops.slice(pickupIndex + 1).map((stop) => ({
        stop,
        distanceFromYouKm: distanceKm(stop, destination),
        pricePerSeat: segmentPrice(pickup, stop),
      })),
    [stops, pickupIndex, pickup, destination],
  );

  const estimate = useMemo(() => estimateFare(origin, destination), [origin, destination]);

  return {
    trip,
    maxSeats: Math.min(trip.availableSeats, MAX_SEATS),
    pickup,
    dropoff,
    pickupOptions,
    dropoffOptions,
    selectPickup,
    selectDropoff,
    distanceKm: dropoff.distanceFromStartKm - pickup.distanceFromStartKm,
    ratePerKm: COST_RATE_PER_KM,
    pricePerSeat: segmentPrice(pickup, dropoff),
    estimate,
  };
}
