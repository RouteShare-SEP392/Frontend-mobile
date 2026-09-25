import { BookingStatus } from '@/types';
import { useBookingsStore } from '@/stores/use-bookings-store';
import { formatTripDateTime } from '@/lib/format-date';

export type UpcomingTripStatus = BookingStatus.CONFIRMED | BookingStatus.PENDING;

export interface UpcomingTrip {
  id: string;
  departureLabel: string;
  originLabel: string;
  destinationLabel: string;
  status: UpcomingTripStatus;
  driverName: string;
  driverRating: number;
}

export interface HomeSummary {
  upcomingTrip: UpcomingTrip | null;
}

// Mock — to be replaced by a single Apollo query once the booking API is
// wired up. Home reads everything it needs from this one hook so there is
// only one loading state instead of one per section. Uses the same mock
// bookings as "Chuyến đi" so both screens agree.
export function useHomeSummary(): HomeSummary & { loading: boolean } {
  const next = useBookingsStore((state) => state.upcoming[0]);
  const upcomingTrip: UpcomingTrip | null =
    next && (next.status === BookingStatus.CONFIRMED || next.status === BookingStatus.PENDING)
      ? {
          id: next.id,
          departureLabel: formatTripDateTime(next.departureAt),
          originLabel: next.originLabel,
          destinationLabel: next.destinationLabel,
          status: next.status,
          driverName: next.driver.name,
          driverRating: next.driver.rating,
        }
      : null;
  return { upcomingTrip, loading: false };
}
