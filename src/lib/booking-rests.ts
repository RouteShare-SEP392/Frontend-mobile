import type { TripDetailStop } from '@/types/trip-detail';

export function bookingRests(stops: TripDetailStop[], pickupTime: string, dropoffTime: string) {
  const pickup = Date.parse(pickupTime);
  const dropoff = Date.parse(dropoffTime);
  if (!Number.isFinite(pickup) || !Number.isFinite(dropoff) || pickup >= dropoff) return [];
  return stops
    .filter(
      (stop) =>
        stop.stopType === 'INTERMEDIATE_STOP' &&
        Number.isFinite(Date.parse(stop.plannedArrivalTime)) &&
        Number.isFinite(Date.parse(stop.plannedDepartureTime)) &&
        Date.parse(stop.plannedDepartureTime) > pickup &&
        Date.parse(stop.plannedArrivalTime) < dropoff,
    )
    .sort((a, b) => a.sequenceOrder - b.sequenceOrder);
}
