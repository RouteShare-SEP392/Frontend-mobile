import { haversineDistanceMeters } from '@/lib/geo';
import type { TripDetailStop } from '@/types/trip-detail';

export function bookingRests(
  stops: TripDetailStop[],
  pickupTime: string,
  dropoffTime: string,
  endpoints?: {
    pickupLatitude: number | null;
    pickupLongitude: number | null;
    dropoffLatitude: number | null;
    dropoffLongitude: number | null;
  },
) {
  const pickup = Date.parse(pickupTime);
  const dropoff = Date.parse(dropoffTime);
  if (!Number.isFinite(pickup) || !Number.isFinite(dropoff) || pickup >= dropoff) return [];
  const coincides = (stop: TripDetailStop, latitude: number | null, longitude: number | null) =>
    latitude != null &&
    longitude != null &&
    haversineDistanceMeters(
      { latitude: Number(stop.latitude), longitude: Number(stop.longitude), label: '' },
      { latitude, longitude, label: '' },
    ) <= 5;
  return stops
    .filter(
      (stop) =>
        stop.stopType === 'INTERMEDIATE_STOP' &&
        Number.isFinite(Date.parse(stop.plannedArrivalTime)) &&
        Number.isFinite(Date.parse(stop.plannedDepartureTime)) &&
        Date.parse(stop.plannedDepartureTime) > pickup &&
        Date.parse(stop.plannedArrivalTime) < dropoff &&
        !(
          endpoints &&
          ((Date.parse(stop.plannedArrivalTime) <= pickup &&
            coincides(stop, endpoints.pickupLatitude, endpoints.pickupLongitude)) ||
            (Date.parse(stop.plannedDepartureTime) >= dropoff &&
              coincides(stop, endpoints.dropoffLatitude, endpoints.dropoffLongitude)))
        ),
    )
    .sort((a, b) => a.sequenceOrder - b.sequenceOrder);
}
