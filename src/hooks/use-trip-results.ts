import { bookingRests } from '@/lib/booking-rests';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { InteractionManager } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { useTripSearchStore } from '@/stores/use-search-store';
import { useFareEstimate } from '@/hooks/use-fare-estimate';
import { TripResult } from '@/mocks/search-trips-mock';
import { formatShortDay, toLocalDateTime } from '@/lib/format-date';
import { combineVietnamDateTime } from '@/lib/publish-trip-schedule';
import { isWithinTripHorizon } from '@/lib/trip-calendar';
import { SEARCH_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import { adaptBookingMatch, bookingSearchInput, BookingMatch } from '@/lib/booking-api-adapter';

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

export function useTripResults() {
  const router = useRouter();
  const origin = useTripSearchStore((state) => state.origin);
  const destination = useTripSearchStore((state) => state.destination);
  const departureDate = useTripSearchStore((state) => state.departureDate);
  const fixedTime = useTripSearchStore((state) => state.fixedTime);
  const seatsNeeded = useTripSearchStore((state) => state.seatsNeeded);
  const fareEstimate = useFareEstimate();

  const [filter, setFilter] = useState<ResultsFilter>('best');
  // Let the map paint first before firing trip search (reduces jank on mount).
  const [networkReady, setNetworkReady] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const interaction = InteractionManager.runAfterInteractions(() => {
      timer = setTimeout(() => setNetworkReady(true), 200);
    });
    return () => {
      interaction.cancel();
      if (timer) clearTimeout(timer);
    };
  }, []);

  const requestedIso = useMemo(
    () => combineVietnamDateTime(toLocalDateTime(departureDate, fixedTime), fixedTime),
    [departureDate, fixedTime],
  );
  const requestedAt = useMemo(() => new Date(requestedIso ?? NaN), [requestedIso]);
  const validDate = !!requestedIso && isWithinTripHorizon(requestedIso);
  const requestedLabel = `${fixedTime} · ${formatShortDay(toLocalDateTime(departureDate, fixedTime))}`;

  const searchInput = useMemo(
    () =>
      bookingSearchInput(
        { latitude: origin.latitude, longitude: origin.longitude },
        { latitude: destination.latitude, longitude: destination.longitude },
        requestedIso ?? new Date(0).toISOString(),
        Number(seatsNeeded) || 1,
      ),
    [
      origin.latitude,
      origin.longitude,
      destination.latitude,
      destination.longitude,
      requestedIso,
      seatsNeeded,
    ],
  );

  const { data, loading, error, refetch } = useQuery<{
    searchTrips: ({ trip: any } & BookingMatch & Record<string, any>)[];
  }>(SEARCH_TRIPS_QUERY, {
    variables: { input: searchInput },
    skip: !networkReady || !validDate,
    fetchPolicy: 'cache-first',
  });

  const results: TripResult[] = useMemo(() => {
    if (!validDate || !data?.searchTrips) return [];
    return data.searchTrips.map((match: any) => {
      const trip = match.trip;
      const departureDateObj = new Date(match.plannedPickupTime);
      const departureTimeStr = formatHHMM(departureDateObj);
      const driverName = trip.driver?.fullName || 'Tài xế RouteShare';
      const vehicleMake = trip.vehicle?.make || '';
      const vehicleModel = trip.vehicle?.model || '';
      const vehicleName = `${vehicleMake} ${vehicleModel}`.trim() || 'Xe 4 chỗ';

      return {
        id: trip.id,
        tripCode: trip.id.slice(0, 8).toUpperCase(),
        driver: {
          id: trip.driver?.id || '',
          name: driverName,
          avatarUrl: trip.driver?.avatarUrl,
          initials: getInitials(driverName),
          rating: Number(trip.driver?.ratingAsDriver || 5.0),
          reviewCount: Number(trip.driver?.totalRidesAsDriver || 0),
          phone: trip.driver?.phone || '',
          vehicleName,
          vehiclePlate: trip.vehicle?.plateNumber || '',
          vehicleColor: trip.vehicle?.color,
          isVerified: true,
        },
        departureTime: departureTimeStr,
        departureAt: match.plannedPickupTime,
        scheduledRestStops: bookingRests(
          trip.stops ?? [],
          match.plannedPickupTime,
          match.plannedDropoffTime,
        ),
        timeFlexibility: trip.isInstantBooking ? 'Đặt ngay' : 'Xác nhận nhanh',
        routeDeviation: 'Theo lộ trình',
        pickupPoint: match.nearestPickupLabel || origin.label,
        dropoffPoint: destination.label,
        availableSeats: match.availableSeatsOnSegment,
        match: adaptBookingMatch(match),
        totalDistanceKm: trip.totalDistanceKm,
        isBestMatch: match.isBestMatch,
        isBehaviorRecommended: match.isBehaviorRecommended,
        behaviorPersonalizationScore: match.behaviorPersonalizationScore,
        nearestPickup: {
          label: match.nearestPickupLabel || origin.label,
          time: formatHHMM(new Date(match.plannedPickupTime)),
          distanceKm: match.nearestPickupDistanceKm,
        },
      };
    });
  }, [data, destination.label, origin.label, validDate]);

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
    (tripId: string) => router.push({ pathname: '/booking/review', params: { tripId } }),
    [router],
  );

  // The search form is the previous screen — editing the search just goes back.
  const editSearch = useCallback(() => router.back(), [router]);

  return {
    loading,
    error: validDate
      ? error
      : new Error('Chỉ được tìm chuyến từ hôm nay đến hết 7 ngày tiếp theo.'),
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
    refetch,
    openTrip,
    editSearch,
  };
}
