import type { BookingApi } from '@/types/booking-api';
import type { PublishedTrip } from '@/types/published-trip';
import { stopArea } from '@/lib/stop-label';
import { TRIP_START_WINDOW_MS } from '@/lib/trip-start-window';
export interface UpcomingTrip {
  id: string;
  kind: 'driver' | 'passenger';
  departureAt: string;
  originLabel: string;
  destinationLabel: string;
  originHint?: string | null;
  destinationHint?: string | null;
  status: string;
  seats: number;
  driverName?: string;
  pendingCount?: number;
  canStart?: boolean;
  isRecurring: boolean;
}
export function selectUpcomingTrips(
  bookings: BookingApi[],
  trips: PublishedTrip[],
  counts: Record<string, number> | undefined,
  now: number,
): UpcomingTrip[] {
  const passengers: UpcomingTrip[] = bookings
    .filter(
      (b) =>
        (b.status === 'CONFIRMED' || b.status === 'PENDING') &&
        Date.parse(b.plannedPickupTime) > now &&
        (b.status !== 'PENDING' || Date.parse(b.expiresAt || b.plannedPickupTime) > now),
    )
    .map((b) => ({
      id: b.id,
      kind: 'passenger',
      isRecurring: b.isRecurringTrip === true,
      departureAt: b.plannedPickupTime,
      originLabel: b.pickupLabel,
      destinationLabel: b.dropoffLabel,
      status: b.status,
      seats: b.seatsBooked,
      driverName: b.driverDisplayName || 'Tài xế RouteShare',
    }));
  const drivers: UpcomingTrip[] = trips
    .filter(
      (t) => t.status === 'PUBLISHED' && Date.parse(t.departureTime) + TRIP_START_WINDOW_MS > now,
    )
    .map((t) => {
      const stops = [...t.stops].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
      return {
        id: t.id,
        kind: 'driver',
        isRecurring: Boolean(t.recurringTemplateId),
        departureAt: t.departureTime,
        originLabel: stops[0]?.stopName || stops[0]?.stopAddress || 'Điểm xuất phát',
        destinationLabel:
          stops[stops.length - 1]?.stopName || stops[stops.length - 1]?.stopAddress || 'Điểm đến',
        originHint: stopArea(stops[0]),
        destinationHint: stopArea(stops[stops.length - 1]),
        status: t.status,
        seats: t.totalSeatsOffered,
        pendingCount: counts ? (counts[t.id] ?? 0) : undefined,
        canStart: now >= Date.parse(t.departureTime) - TRIP_START_WINDOW_MS,
      };
    });
  return [...passengers, ...drivers].sort(
    (a, b) => Date.parse(a.departureAt) - Date.parse(b.departureAt) || a.id.localeCompare(b.id),
  );
}
