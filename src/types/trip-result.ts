import type { TripSearchResult } from '@/types/trip';
export interface NearestPickup {
  label: string;
  time: string;
  distanceKm: number;
}

export type TripResult = TripSearchResult & {
  /** ISO datetime of this departure (date + time — never time alone). */
  departureAt: string;
  nearestPickup: NearestPickup;
  scheduledRestStops?: import('@/lib/stored-trip-itinerary').ScheduledTripStop[];
  match?: import('@/lib/booking-api-adapter').BookingMatch;
};
