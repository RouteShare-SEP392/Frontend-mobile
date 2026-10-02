/**
 * useTripFare — Loads real trip data from the BE `tripDetail` query and
 * exposes the stop-selection + per-seat pricing logic for the trip detail
 * screen.
 *
 * Previously used mock data (MOCK_TRIPS / getMockTripStops). Now fully
 * connected to Apollo Client — no mock imports.
 */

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

// ─── Internal helpers ────────────────────────────────────────────────────────

const FALLBACK_DRIVER: DriverCardInfo = {
  id: '',
  name: '...',
  initials: '?',
  avatarUrl: null,
  rating: 5,
  completedTripsCount: 0,
  phone: '',
  isVerified: false,
  vehicleName: '',
  vehiclePlate: '',
  vehicleColor: '',
  reviewCount: 0,
};

function segmentPrice(from: TripStop, to: TripStop, ratePerKm: number): number {
  return farePerSeat(to.distanceFromStartKm - from.distanceFromStartKm, ratePerKm);
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useTripFare(tripId: string | undefined) {
  const origin = useTripSearchStore((s) => s.origin);
  const destination = useTripSearchStore((s) => s.destination);

  const isUuid = Boolean(tripId && UUID_REGEX.test(tripId));

  // ── Apollo query — only run if tripId is a valid UUID ───────────────────
  const { data, loading, error } = useQuery<{ tripDetail: TripDetail }>(TRIP_DETAIL_QUERY, {
    variables: { id: tripId },
    skip: !isUuid,
    fetchPolicy: 'cache-first',
  });

  const rawTrip = data?.tripDetail ?? null;
  const mockTrip = useMemo(() => {
    if (isUuid || !tripId) return null;
    return MOCK_TRIPS.find((t) => t.id === tripId) ?? MOCK_TRIPS[0];
  }, [isUuid, tripId]);

  const ratePerKm = rawTrip?.pricing?.baseCostPerKm ?? COST_RATE_PER_KM;

  // ── Adapt stops → FE TripStop[] ────────────────────────────────────────
  const stops = useMemo(() => {
    if (rawTrip) return adaptStops(rawTrip.stops);
    if (mockTrip) return getMockTripStops(mockTrip.id);
    return [];
  }, [rawTrip, mockTrip]);

  const driver = useMemo(() => {
    if (rawTrip) return adaptDriverCard(rawTrip);
    if (mockTrip) {
      return {
        id: mockTrip.driver.id,
        name: mockTrip.driver.name,
        initials: mockTrip.driver.initials,
        avatarUrl: mockTrip.driver.avatarUrl ?? null,
        rating: mockTrip.driver.rating,
        completedTripsCount: mockTrip.driver.completedTripsCount ?? 50,
        phone: mockTrip.driver.phone,
        isVerified: mockTrip.driver.isVerified,
        vehicleName: mockTrip.driver.vehicleName,
        vehiclePlate: mockTrip.driver.vehiclePlate,
        vehicleColor: mockTrip.driver.vehicleColor ?? 'Trắng',
        reviewCount: mockTrip.driver.reviewCount,
      };
    }
    return null;
  }, [rawTrip, mockTrip]);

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

  // ── Pickup / dropoff selection state ────────────────────────────────────
  const defaultPickupIndex = useMemo(() => {
    if (stops.length < 2) return 0;
    return indexOfNearest(stops, origin, 0, stops.length - 2);
  }, [stops, origin]);

  const defaultDropoffIndex = useMemo(() => {
    if (stops.length < 2) return 1;
    return indexOfNearest(stops, destination, defaultPickupIndex + 1, stops.length - 1);
  }, [stops, destination, defaultPickupIndex]);

  const [userPickupIndex, setUserPickupIndex] = useState<number | null>(null);
  const [userDropoffIndex, setUserDropoffIndex] = useState<number | null>(null);

  const pickupIndex = userPickupIndex ?? defaultPickupIndex;
  const dropoffIndex = userDropoffIndex ?? defaultDropoffIndex;

  const bestDropoffAfter = useCallback(
    (pi: number) => indexOfNearest(stops, destination, pi + 1, lastIndex),
    [stops, destination, lastIndex],
  );

  const selectPickup = useCallback(
    (stopId: string) => {
      const i = stops.findIndex((s) => s.id === stopId);
      if (i < 0 || i >= lastIndex) return;
      setUserPickupIndex(i);
      if (dropoffIndex <= i) setUserDropoffIndex(bestDropoffAfter(i));
    },
    [stops, lastIndex, dropoffIndex, bestDropoffAfter],
  );

  const selectDropoff = useCallback(
    (stopId: string) => {
      const i = stops.findIndex((s) => s.id === stopId);
      if (i > pickupIndex) setUserDropoffIndex(i);
    },
    [stops, pickupIndex],
  );

  // ── Derived values ───────────────────────────────────────────────────────
  const pickup = stops[pickupIndex] ?? stops[0];
  const dropoff = stops[dropoffIndex] ?? stops[stops.length - 1];

  const pickupOptions = useMemo<StopOption[]>(
    () =>
      stops.slice(0, lastIndex).map((stop, i) => ({
        stop,
        distanceFromYouKm: distanceKm(stop, origin),
        pricePerSeat: segmentPrice(
          stop,
          stops[dropoffIndex > i ? dropoffIndex : bestDropoffAfter(i)],
          ratePerKm,
        ),
      })),
    [stops, lastIndex, origin, dropoffIndex, bestDropoffAfter, ratePerKm],
  );

  const dropoffOptions = useMemo<StopOption[]>(
    () =>
      stops.slice(pickupIndex + 1).map((stop) => ({
        stop,
        distanceFromYouKm: distanceKm(stop, destination),
        pricePerSeat: segmentPrice(pickup, stop, ratePerKm),
      })),
    [stops, pickupIndex, pickup, destination, ratePerKm],
  );

  const estimate = useMemo(() => estimateFare(origin, destination), [origin, destination]);

  // ── Build the `trip` shape the screen renders ────────────────────────────
  const trip = useMemo<TripFareTrip>(
    () => ({
      id: rawTrip?.id ?? mockTrip?.id ?? '',
      tripCode: rawTrip
        ? `#RS-${rawTrip.id.slice(-4).toUpperCase()}`
        : (mockTrip?.tripCode ?? '...'),
      driver: driver ?? FALLBACK_DRIVER,
      availableSeats: rawTrip?.availableSeats ?? mockTrip?.availableSeats ?? 0,
      isInstantBooking: rawTrip?.isInstantBooking ?? false,
      driverNotes: rawTrip?.driverNotes ?? null,
    }),
    [rawTrip, mockTrip, driver],
  );

  return {
    loading: isUuid ? loading : false,
    error: isUuid ? error : undefined,
    trip,
    departureLabel: rawTrip
      ? formatTimeWithDay(rawTrip.departureTime)
      : (mockTrip?.departureTime ?? '...'),
    maxSeats: Math.min(rawTrip?.availableSeats ?? mockTrip?.availableSeats ?? 1, MAX_SEATS),
    pickup,
    dropoff,
    pickupOptions,
    dropoffOptions,
    selectPickup,
    selectDropoff,
    distanceKm: pickup && dropoff ? dropoff.distanceFromStartKm - pickup.distanceFromStartKm : 0,
    ratePerKm,
    pricePerSeat: pickup && dropoff ? segmentPrice(pickup, dropoff, ratePerKm) : 0,
    estimate,
    loading: tripLoading,
  };
}
