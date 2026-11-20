import { useMemo, useState } from 'react';
import { Share } from 'react-native';
import { useQuery } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { DRIVER_TRIP_SUMMARY_QUERY } from '@/graphql/queries/booking.queries';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { driverPassengerMarkers } from '@/lib/driver-passenger-markers';
import { displayRating } from '@/lib/review-rules';
import { storedTripMap } from '@/lib/stored-trip-itinerary';
import { useTripSearchStore } from '@/stores/use-search-store';
import type { DriverTripSummary } from '@/types/driver-trip-summary';

export const TRIP_STATUS_LABELS = {
  DRAFT: 'Bản nháp',
  PUBLISHED: 'Đã đăng',
  IN_PROGRESS: 'Đang di chuyển',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Hết hạn',
} as const;

export interface TripStopDetail {
  id: string;
  sequenceOrder: number;
  stopName: string;
  stopAddress: string;
  stopType: string;
  latitude: number;
  longitude: number;
  plannedArrivalTime?: string;
  plannedDepartureTime?: string;
}

export interface PublishedTripDetail {
  id: string;
  driverId: string;
  routePolyline?: string | null;
  departureTime: string;
  estimatedArrivalTime: string;
  actualStartedAt?: string | null;
  actualCompletedAt?: string | null;
  recurringTemplateId?: string | null;
  totalSeatsOffered: number;
  availableSeats: number;
  luggageAllowed: string;
  isInstantBooking: boolean;
  totalDistanceKm: number;
  totalDurationMinutes: number;
  status: keyof typeof TRIP_STATUS_LABELS;
  driverNotes?: string;
  cancellationReason?: string | null;
  driver?: {
    id: string;
    fullName: string;
    avatarUrl?: string;
    ratingAsDriver?: number;
    reviewCountAsDriver?: number;
    totalRidesAsDriver?: number;
    phone?: string;
  };
  vehicle?: {
    id: string;
    make: string;
    model: string;
    plateNumber: string;
    /** CAR_4_SEATS | CAR_7_SEATS | MOTORBIKE (returned by TRIP_DETAIL). */
    vehicleType?: string | null;
    color?: string;
    photoUrl?: string;
  };
  stops: TripStopDetail[];
  pricing?: {
    id: string;
    baseCostPerKm: number;
    totalEstimatedFare: number;
  };
}

interface TripDetailData {
  tripDetail: PublishedTripDetail;
}

/** Manages trip detail query, driver passenger map markers, and sharing for a published trip. */
export function usePublishedTripDetail(id?: string) {
  const visible = useScreenVisible();
  const { user } = useAuth();
  const searchStore = useTripSearchStore();
  const [selectedMarkerId, setSelectedMarkerId] = useState<string>();

  const { data, loading, error, refetch } = useQuery<TripDetailData>(TRIP_DETAIL_QUERY, {
    variables: { id },
    skip: !id || !visible,
    fetchPolicy: 'cache-and-network',
  });

  const trip = data?.tripDetail;
  const isDriver = !!(trip && user && trip.driverId === user.id);

  const isDriverHistory =
    isDriver &&
    (trip.status === 'COMPLETED' || trip.status === 'CANCELLED' || trip.status === 'EXPIRED');

  const passengerSummary = useQuery<{ driverTripSummary: DriverTripSummary }>(
    DRIVER_TRIP_SUMMARY_QUERY,
    {
      variables: { tripId: id },
      skip: !id || !isDriver || !visible || isDriverHistory,
      fetchPolicy: 'cache-and-network',
    },
  );

  const map = useMemo(() => (trip ? storedTripMap(trip) : undefined), [trip]);

  const passengerMap = useMemo(
    () =>
      driverPassengerMarkers(
        isDriver ? (passengerSummary.data?.driverTripSummary.mapBookings ?? []) : [],
      ),
    [isDriver, passengerSummary.data],
  );

  const waypointMarkers = useMemo(
    () => [...(map?.waypointMarkers ?? []), ...passengerMap.markers],
    [map, passengerMap],
  );

  const selectedMarker = passengerMap.markers.find((marker) => marker.id === selectedMarkerId);

  const stops = trip?.stops;
  const sortedStops = useMemo(() => {
    if (!stops) return [];
    return [...stops].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  }, [stops]);

  const originStop = sortedStops[0];
  const destStop = sortedStops[sortedStops.length - 1];

  const mapOrigin = useMemo(() => {
    if (originStop) {
      return {
        latitude: originStop.latitude,
        longitude: originStop.longitude,
        label: originStop.stopName || originStop.stopAddress,
      };
    }
    return searchStore.origin;
  }, [originStop, searchStore.origin]);

  const mapDestination = useMemo(() => {
    if (destStop) {
      return {
        latitude: destStop.latitude,
        longitude: destStop.longitude,
        label: destStop.stopName || destStop.stopAddress,
      };
    }
    return searchStore.destination;
  }, [destStop, searchStore.destination]);

  const driverRating = displayRating(
    trip?.driver?.ratingAsDriver,
    trip?.driver?.reviewCountAsDriver,
  );

  const shareTrip = async () => {
    if (!trip) return;
    try {
      await Share.share({
        message: `Ghép xe RouteShare: Tuyến ${mapOrigin?.label ?? 'Chưa có điểm xuất phát'} đi ${mapDestination?.label ?? 'Chưa có điểm đến'}. Khởi hành lúc ${new Date(trip.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}. Chọn điểm đón/trả để kiểm tra chỗ trống.`,
      });
    } catch {
      // Ignored
    }
  };

  return {
    trip,
    loading,
    error,
    refetch,
    isDriver,
    isDriverHistory,
    driverRating,
    route: map?.route,
    waypointMarkers,
    sortedStops,
    mapOrigin,
    mapDestination,
    selectedMarker,
    setSelectedMarkerId,
    missingPassengerPoints: passengerMap.missingPoints,
    passengerSummaryError: passengerSummary.error,
    refetchPassengerSummary: () => passengerSummary.refetch().catch(() => {}),
    shareTrip,
  };
}
