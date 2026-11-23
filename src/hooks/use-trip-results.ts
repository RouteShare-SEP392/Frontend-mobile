import { bookingRests } from '@/lib/booking-rests';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { InteractionManager } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { useTripSearchStore, type VehicleFilter } from '@/stores/use-search-store';
import { TripResult } from '@/types/trip-result';
import { formatShortDay, toLocalDateTime } from '@/lib/format-date';
import { combineVietnamDateTime } from '@/lib/publish-trip-schedule';
import { isWithinTripHorizon } from '@/lib/trip-calendar';
import { SEARCH_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import { adaptBookingMatch, bookingSearchInput, BookingMatch } from '@/lib/booking-api-adapter';

export type ResultsFilter = 'best' | 'closest' | 'soonest';

/** Presentation only: searches themselves use the server's configured window. */
const MATCH_WINDOW_MIN = 60;

function byDeparture(a: TripResult, b: TripResult): number {
  return a.departureAt.localeCompare(b.departureAt);
}

const SORTERS: Record<Exclude<ResultsFilter, 'best'>, (a: TripResult, b: TripResult) => number> = {
  closest: (a, b) => a.nearestPickup.distanceKm - b.nearestPickup.distanceKm,
  soonest: byDeparture,
};

const VEHICLE_FILTER_LABEL: Record<VehicleFilter, string | null> = {
  ALL: null,
  CAR: 'Ô tô',
  MOTORBIKE: 'Xe máy',
};

function matchesVehicle(trip: TripResult, filter: VehicleFilter): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'MOTORBIKE') return trip.vehicleType === 'MOTORBIKE';
  return !!trip.vehicleType?.startsWith('CAR');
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

export function useTripResults() {
  const router = useRouter();
  const origin = useTripSearchStore((state) => state.origin);
  const destination = useTripSearchStore((state) => state.destination);
  const departureDate = useTripSearchStore((state) => state.departureDate);
  const fixedTime = useTripSearchStore((state) => state.fixedTime);
  const seatsNeeded = useTripSearchStore((state) => state.seatsNeeded);
  const vehicleFilter = useTripSearchStore((state) => state.vehicleFilter);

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
      origin && destination
        ? bookingSearchInput(
            { latitude: origin?.latitude, longitude: origin?.longitude },
            { latitude: destination?.latitude, longitude: destination?.longitude },
            requestedIso ?? new Date(0).toISOString(),
            Number(seatsNeeded) || 1,
          )
        : undefined,
    [origin, destination, requestedIso, seatsNeeded],
  );

  const { data, loading, error, refetch } = useQuery<{
    searchTrips: ({ trip: any } & BookingMatch & Record<string, any>)[];
  }>(SEARCH_TRIPS_QUERY, {
    variables: { input: searchInput },
    skip: !networkReady || !validDate || !searchInput,
    fetchPolicy: 'network-only',
  });

  const results: TripResult[] = useMemo(() => {
    if (!validDate || !origin || !destination || !data?.searchTrips) return [];
    return data.searchTrips.map((match: any) => {
      const trip = match.trip;
      const departureDateObj = new Date(match.plannedPickupTime);
      const departureTimeStr = formatHHMM(departureDateObj);
      const driverName = trip.driver?.fullName || 'Tài xế RouteShare';
      const vehicleMake = trip.vehicle?.make || '';
      const vehicleModel = trip.vehicle?.model || '';
      const vehicleType: string | undefined = trip.vehicle?.vehicleType ?? undefined;
      const vehicleName =
        `${vehicleMake} ${vehicleModel}`.trim() ||
        (vehicleType === 'MOTORBIKE'
          ? 'Xe máy'
          : vehicleType === 'CAR_7_SEATS'
            ? 'Xe 7 chỗ'
            : 'Xe 4 chỗ');

      return {
        id: trip.id,
        fareEstimate:
          match.originalEstimatedTotalAmount != null && match.estimatedTotalAmount != null
            ? {
                original: match.originalEstimatedTotalAmount,
                payable: match.estimatedTotalAmount,
                discountPercent: match.repeatPassengerDiscountPercent ?? 0,
                seats: Number(seatsNeeded) || 1,
              }
            : undefined,
        recurringTemplateId: trip.recurringTemplateId,
        tripCode: trip.id.slice(0, 8).toUpperCase(),
        driver: {
          id: trip.driver?.id || '',
          name: driverName,
          avatarUrl: trip.driver?.avatarUrl,
          initials: getInitials(driverName),
          rating: Number(trip.driver?.ratingAsDriver ?? 0),
          reviewCount: trip.driver?.reviewCountAsDriver,
          phone: trip.driver?.phone || '',
          vehicleName,
          vehiclePlate: trip.vehicle?.plateNumber || '',
          vehicleColor: trip.vehicle?.color,
          vehiclePhotoUrl: trip.vehicle?.photoUrl ?? null,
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
        pickupPoint: match.nearestPickupLabel || origin?.label,
        dropoffPoint: destination?.label,
        availableSeats: match.availableSeatsOnSegment,
        match: adaptBookingMatch(match),
        totalDistanceKm: trip.totalDistanceKm,
        isBestMatch: match.isBestMatch,
        vehicleType,
        luggageAllowed: trip.luggageAllowed ?? undefined,
        nearestPickup: {
          label: match.nearestPickupLabel || origin?.label,
          time: formatHHMM(new Date(match.plannedPickupTime)),
          distanceKm: match.nearestPickupDistanceKm,
        },
      };
    });
  }, [data, destination, origin, validDate, seatsNeeded]);

  const sortedResults = useMemo(() => {
    const requestedMs = requestedAt.getTime();
    const offset = (trip: TripResult) => Math.abs(Date.parse(trip.departureAt) - requestedMs);
    const compareBest = (a: TripResult, b: TripResult) =>
      Number(!!b.isBestMatch) - Number(!!a.isBestMatch) ||
      offset(a) - offset(b) ||
      byDeparture(a, b);
    return results
      .filter((t) => matchesVehicle(t, vehicleFilter))
      .sort(filter === 'best' ? compareBest : SORTERS[filter]);
  }, [results, vehicleFilter, filter, requestedAt]);

  // Honest about time: if nothing leaves near the requested time, say so
  // instead of silently showing trips from another day.
  const hasTripNearRequestedTime = useMemo(
    () =>
      sortedResults.some(
        (t) =>
          Math.abs(new Date(t.departureAt).getTime() - requestedAt.getTime()) <=
          MATCH_WINDOW_MIN * 60 * 1000,
      ),
    [sortedResults, requestedAt],
  );

  const openTrip = useCallback(
    (tripId: string) => router.push({ pathname: '/booking/review', params: { tripId } }),
    [router],
  );

  // The search form is the previous screen — editing the search just goes back.
  const editSearch = useCallback(() => router.back(), [router]);

  return {
    loading,
    error:
      !origin || !destination
        ? new Error('Vui lòng chọn điểm đón và điểm đến.')
        : validDate
          ? error
          : new Error('Chỉ được tìm chuyến từ hôm nay đến hết 7 ngày tiếp theo.'),
    origin,
    destination,
    routeLabel: `${origin?.label} → ${destination?.label}`,
    whenLabel: [requestedLabel, `${seatsNeeded} người`, VEHICLE_FILTER_LABEL[vehicleFilter]]
      .filter(Boolean)
      .join(' · '),
    vehicleFilterLabel: VEHICLE_FILTER_LABEL[vehicleFilter],
    requestedAt,
    requestedLabel,
    hasTripNearRequestedTime,
    filter,
    setFilter,
    results: sortedResults,
    refetch,
    openTrip,
    editSearch,
  };
}
