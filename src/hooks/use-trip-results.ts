import { haversineDistanceMeters } from '@/lib/geo';
import { useResultStopPicker } from './use-result-stop-picker';
import { bookingRests } from '@/lib/booking-rests';
import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { AppState } from 'react-native';
import { searchSession } from '@/lib/search-session';
import { useAuth } from '@/context/auth.context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useApolloClient } from '@apollo/client/react';
import { useTripSearchStore, type VehicleFilter } from '@/stores/use-search-store';
import { TripResult } from '@/types/trip-result';
import { formatShortDay, toLocalDateTime } from '@/lib/format-date';
import { combineVietnamDateTime } from '@/lib/publish-trip-schedule';
import { isWithinTripHorizon, formatVietnamTimeHm } from '@/lib/trip-calendar';
import { mergeOptions, passageKey } from '@/lib/grouped-options';
import { LEGACY_SEARCH_TRIPS_QUERY, SEARCH_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import { adaptBookingMatch, bookingSearchInput, BookingMatch } from '@/lib/booking-api-adapter';
import { sortTripResults, type ResultsFilter } from '@/lib/trip-result-sort';
import { vehicleTypeLabel } from '@/components/common/vehicle-summary';

export type { ResultsFilter } from '@/lib/trip-result-sort';

const VEHICLE_FILTER_LABEL: Record<VehicleFilter, string | null> = {
  ALL: null,
  CAR: 'Ô tô',
  MOTORBIKE: 'Xe máy',
};

function formatHHMM(date: Date): string {
  return formatVietnamTimeHm(date.toISOString()) ?? '';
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

  const [expanded, setExpanded] = useState(false);
  const [filter, setFilter] = useState<ResultsFilter>('best');
  // Let the map paint first before firing trip search (reduces jank on mount).
  const [networkReady, setNetworkReady] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const frame = requestAnimationFrame(() => {
      timer = setTimeout(() => setNetworkReady(true), 200);
    });
    return () => {
      cancelAnimationFrame(frame);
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
            vehicleFilter,
            expanded,
          )
        : undefined,
    [origin, destination, requestedIso, seatsNeeded, vehicleFilter, expanded],
  );

  const client = useApolloClient();
  const legacyClient = useRef<typeof client | null>(null);
  const { user } = useAuth();
  type Page = { searchTrips: ({ trip: any } & BookingMatch & Record<string, any>)[] };
  const key =
    networkReady && validDate && searchInput && user?.id
      ? JSON.stringify([user.id, searchInput])
      : null;
  const active = useRef<ReturnType<typeof searchSession<Page>> | null>(null);
  const [page, setPage] = useState<{
    key: string;
    data?: Page;
    error?: Error;
    loading: boolean;
    stale: boolean;
  }>();
  useEffect(() => {
    if (!key || !searchInput) return;
    const session = searchSession<Page>(
      async () => {
        const load = (query: typeof SEARCH_TRIPS_QUERY) =>
          client.query<Page>({
            query,
            variables: { input: searchInput },
            fetchPolicy: 'no-cache',
            context: { queryDeduplication: false },
          });
        const response = await load(
          legacyClient.current === client ? LEGACY_SEARCH_TRIPS_QUERY : SEARCH_TRIPS_QUERY,
        ).catch((err: unknown) => {
          if (
            legacyClient.current === client ||
            !(err instanceof Error) ||
            !/Cannot query field "(segmentPolyline|suggestedOptions|meetingStopSuggestionLimit|hasMoreStopChoices)"/.test(
              err.message,
            )
          )
            throw err;
          legacyClient.current = client;
          return load(LEGACY_SEARCH_TRIPS_QUERY);
        });
        if (!response.data) throw new Error('Không tải được chuyến.');
        return response.data;
      },
      (page) => page.searchTrips.map((row) => row.trip.id),
      (state) => setPage({ key, ...state }),
    );
    active.current = session;
    return () => {
      session.dispose();
      active.current = null;
    };
  }, [key, client, searchInput]);
  useFocusEffect(
    useCallback(() => {
      if (!key || !searchInput || !client) return;
      const refresh = () => void active.current?.refresh(Date.now());
      if (!AppState.currentState || AppState.currentState === 'active') refresh();
      const sub = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => sub.remove();
    }, [key, client, searchInput]),
  );
  const refetch = useCallback(
    () => active.current?.refresh(Date.now(), true) ?? Promise.resolve(),
    [],
  );
  const current = page?.key === key ? page : undefined;
  const { data, error, stale, loading } = current ?? { loading: !!key };

  const stops = useResultStopPicker(key, searchInput, origin?.label, destination?.label, data);
  const matches = data?.searchTrips;
  const results: TripResult[] = useMemo(() => {
    if (!validDate || !origin || !destination || !matches) return [];
    function adapt(match: any): TripResult {
      const trip = match.trip;
      const departureDateObj = new Date(match.plannedPickupTime);
      const departureTimeStr = formatHHMM(departureDateObj);
      const driverName = trip.driver?.fullName || 'Tài xế RouteShare';
      const vehicleMake = trip.vehicle?.make || '';
      const vehicleModel = trip.vehicle?.model || '';
      const vehicleType: string | undefined = trip.vehicle?.vehicleType ?? undefined;
      const vehicleName = `${vehicleMake} ${vehicleModel}`.trim();

      return {
        id: trip.id,
        routeRevision: trip.revision,
        routeStops: trip.stops,
        hasStopChoices: match.hasStopChoices,
        meetingDropoff: match.nearestDropoffLabel,
        bookingPointPolicy: trip.bookingPointPolicy,
        fareEstimate:
          match.estimatedTotalAmount != null
            ? {
                payable: match.estimatedTotalAmount,
                details: match.estimatedFareDetails,
                discountPercent: match.repeatPassengerDiscountPercent ?? 0,
                seats: Number(seatsNeeded) || 1,
                pickup: origin!.label,
                dropoff: destination!.label,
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
          vehicleName: vehicleName || (vehicleTypeLabel(vehicleType) ? '' : 'Chưa có thông tin xe'),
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
        requestedPickupLabel: origin!.label,
        dropoffPoint: destination!.label,
        availableSeats: match.availableSeatsOnSegment,
        pickupWalk: match.pickupWalk,
        dropoffWalk: match.dropoffWalk,
        dropoffAccessDistanceKm: match.nearestDropoffDistanceKm,
        match: adaptBookingMatch(match),
        totalDistanceKm: trip.totalDistanceKm,
        isBestMatch: match.isBestMatch,
        vehicleType,
        luggageAllowed: trip.luggageAllowed ?? undefined,
        nearestPickup: {
          label: match.nearestPickupLabel || 'Điểm đón trên tuyến',
          time: formatHHMM(new Date(match.plannedPickupTime)),
          distanceKm: match.nearestPickupDistanceKm,
        },
      };
    }
    return matches.map((row) => {
      const saved = stops.choices[row.trip.id];
      const selected = saved?.preview;
      const raw: BookingMatch[] = row.suggestedOptions ?? [];
      if (!raw.length) {
        if (selected && saved.page === data)
          return adapt({
            ...row,
            ...selected,
            nearestPickupLabel: selected.pickupMeetingLabel,
            nearestDropoffLabel: selected.dropoffMeetingLabel,
          });
        return adapt(row);
      }
      const limit = row.meetingStopSuggestionLimit ?? raw.length;
      const { rows, missing } = mergeOptions(raw, selected, limit);
      const options = rows.map((option) => adapt({ ...option, trip: row.trip }));
      const fresh = selected && saved.page === data;
      if (fresh) {
        const chosen = adapt({
          ...selected,
          trip: row.trip,
          nearestPickupLabel: selected.pickupMeetingLabel,
          nearestDropoffLabel: selected.dropoffMeetingLabel,
          nearestPickupDistanceKm:
            haversineDistanceMeters(origin, {
              label: '',
              latitude: selected.pickupLatitude,
              longitude: selected.pickupLongitude,
            }) / 1000,
          nearestDropoffDistanceKm:
            haversineDistanceMeters(destination, {
              label: '',
              latitude: selected.dropoffLatitude,
              longitude: selected.dropoffLongitude,
            }) / 1000,
        });
        const idx = rows.findIndex(
          (x) =>
            (x as { pickupStopId?: string }).pickupStopId === selected.pickupStopId ||
            passageKey(x) === passageKey(selected),
        );
        if (idx >= 0) options.splice(idx, 1);
        options.unshift(chosen);
        options.splice(limit);
      }
      const ranks = new Map(raw.map((item, index) => [passageKey(item), index]));
      for (const option of options)
        option.suggestionRank = ranks.get(passageKey(option.match!)) ?? Infinity;
      return {
        ...options[0],
        options,
        hasStopChoices: row.hasStopChoices,
        hasMoreStopChoices: row.hasMoreStopChoices || missing,
        missingOption: missing && !fresh,
      };
    });
  }, [matches, destination, origin, validDate, seatsNeeded, stops.choices, data]);

  const sortedResults = useMemo(
    () => sortTripResults(results, filter, requestedAt),
    [results, filter, requestedAt],
  );

  const openTrip = useCallback(
    (tripId: string, option?: TripResult | import('@/types/booking-api').BookingPreviewApi) => {
      if (!origin || !destination || !searchInput) return;
      const original = matches?.find(
        (result: { trip: { id: string } }) => result.trip.id === tripId,
      );
      const match =
        option && 'tripId' in option
          ? option
          : option?.match
            ? { ...option.match, estimatedTotalAmount: option.fareEstimate?.payable }
            : original;
      router.push({
        pathname: '/booking/review',
        params: {
          tripId,
          source: 'search',
          viewOption: option ? '1' : undefined,
          pickupLabel: origin.label,
          pickupLat: String(origin.latitude),
          pickupLng: String(origin.longitude),
          dropoffLabel: destination.label,
          dropoffLat: String(destination.latitude),
          dropoffLng: String(destination.longitude),
          seats: String(searchInput.seatsNeeded),
          stopSession: original?.hasStopChoices ? stops.session : undefined,
          publishedStops:
            original?.trip.bookingPointPolicy === 'PUBLISHED_STOPS_V1' ? '1' : undefined,
          requestedAt: searchInput.departureTime,
          expandedSearch: String(!!searchInput.timeWindowMinutes),
          searchedPickup: match?.plannedPickupTime,
          searchedDropoff: match?.plannedDropoffTime,
          searchedFare: match?.estimatedTotalAmount ?? undefined,
          pickupTripLegId: match?.pickupTripLegId,
          pickupFraction: match?.pickupFraction,
          dropoffTripLegId: match?.dropoffTripLegId,
          dropoffFraction: match?.dropoffFraction,
        },
      });
    },
    [router, origin, destination, searchInput, matches, stops.session],
  );

  // The search form is the previous screen — editing the search just goes back.
  const editSearch = useCallback(() => router.back(), [router]);

  return {
    searchKey: key,
    expanded,
    stale,
    resetSearch: () => setExpanded(false),
    expandSearch: () => setExpanded(true),
    loading: loading || !networkReady,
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
    filter,
    setFilter,
    stops,
    results: sortedResults,
    refetch,
    openTrip,
    editSearch,
  };
}
