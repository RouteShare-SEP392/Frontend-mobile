import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { MOCK_TRIPS } from '@/mocks/trip-mock-data';
import { getMockTripStops } from '@/mocks/trip-stops-mock-data';
import { mockTripDepartureAt } from '@/mocks/search-trips-mock';
import { formatTimeWithDay } from '@/lib/format-date';
import { COST_RATE_PER_KM, estimateFare, farePerSeat } from '@/lib/cost-estimate';
import {
  indexOfNearestStop as indexOfNearest,
  stopDistanceKm as distanceKm,
} from '@/lib/trip-stops';
import { useTripSearchStore } from '@/stores/use-search-store';
import { MAX_SEATS } from '@/hooks/use-trip-search';
import { TripStop } from '@/types/trip';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';

export interface StopOption {
  stop: TripStop;
  /** Straight-line distance from the point the passenger searched with. */
  distanceFromYouKm: number;
  /** Price per seat if this option is chosen (with the other end unchanged). */
  pricePerSeat: number;
}

function formatHHMM(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Precomputed pricing matrix (from stop → to stop) for this trip. */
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
  const departureDate = useTripSearchStore((state) => state.departureDate);
  const fixedTime = useTripSearchStore((state) => state.fixedTime);

  const { data: realData, loading: tripLoading } = useQuery<{ tripDetail: any }>(
    TRIP_DETAIL_QUERY,
    {
      variables: { id: tripId },
      skip: !tripId || tripId.startsWith('mock-'),
      fetchPolicy: 'cache-and-network',
    },
  );

  const trip = useMemo(() => {
    if (realData?.tripDetail) {
      const td = realData.tripDetail;
      const driverName = td.driver?.fullName || 'Tài xế RouteShare';
      const vehicleName =
        `${td.vehicle?.make || ''} ${td.vehicle?.model || ''}`.trim() || 'Xe 4 chỗ';

      return {
        id: td.id,
        tripCode: td.id.slice(0, 8).toUpperCase(),
        driver: {
          id: td.driver?.id || td.driverId,
          name: driverName,
          avatarUrl: td.driver?.avatarUrl,
          initials: getInitials(driverName),
          rating: Number(td.driver?.ratingAsDriver || 5.0),
          reviewCount: Number(td.driver?.totalRidesAsDriver || 0),
          completedTripsCount: Number(td.driver?.totalRidesAsDriver || 0),
          phone: td.driver?.phone || '',
          vehicleName,
          vehiclePlate: td.vehicle?.plateNumber || '',
          vehicleColor: td.vehicle?.color,
          isVerified: true,
        },
        departureTime: formatHHMM(new Date(td.departureTime)),
        timeFlexibility: td.isInstantBooking ? 'Đặt ngay' : 'Xác nhận nhanh',
        routeDeviation: 'Theo lộ trình',
        pickupPoint: td.stops?.[0]?.stopName || origin.label,
        dropoffPoint: td.stops?.[td.stops.length - 1]?.stopName || destination.label,
        availableSeats: td.availableSeats,
        totalDistanceKm: td.totalDistanceKm,
        costPerKm: td.pricing?.baseCostPerKm || COST_RATE_PER_KM,
        totalEstimatedFare: td.pricing?.totalEstimatedFare,
      };
    }
    return MOCK_TRIPS.find((t) => t.id === tripId) ?? MOCK_TRIPS[0];
  }, [realData, tripId, origin.label, destination.label]);

  const stops: TripStop[] = useMemo(() => {
    if (realData?.tripDetail?.stops && realData.tripDetail.stops.length > 0) {
      const sorted = [...realData.tripDetail.stops].sort(
        (a: any, b: any) => a.sequenceOrder - b.sequenceOrder,
      );
      return sorted.map((s: any, idx: number) => {
        const arrivalDate = s.plannedArrivalTime ? new Date(s.plannedArrivalTime) : new Date();
        const distRatio = sorted.length > 1 ? idx / (sorted.length - 1) : 0;
        return {
          id: s.id,
          label: s.stopName || s.stopAddress,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
          time: formatHHMM(arrivalDate),
          distanceFromStartKm:
            Math.round(Number(realData.tripDetail.totalDistanceKm) * distRatio * 10) / 10,
        };
      });
    }
    return getMockTripStops(trip.id);
  }, [realData, trip.id]);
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

  // Same departure the results card showed (date + time, never time alone).
  const departureLabel = useMemo(
    () => formatTimeWithDay(mockTripDepartureAt(trip, departureDate, fixedTime).toISOString()),
    [trip, departureDate, fixedTime],
  );

  return {
    trip,
    departureLabel,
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
    loading: tripLoading,
  };
}
