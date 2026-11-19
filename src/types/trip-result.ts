import type { TripSearchResult } from '@/types/trip';
export interface NearestPickup {
  label: string;
  time: string;
  distanceKm: number;
}

export type TripResult = TripSearchResult & {
  fareEstimate?: { original: string; payable: string; discountPercent: number; seats: number };
  recurringTemplateId?: string | null;
  /** ISO datetime of this departure (date + time — never time alone). */
  departureAt: string;
  nearestPickup: NearestPickup;
  /** CAR_4_SEATS | CAR_7_SEATS | MOTORBIKE; undefined when the trip has no vehicle attached. */
  vehicleType?: string;
  luggageAllowed?: string;
  scheduledRestStops?: import('@/lib/stored-trip-itinerary').ScheduledTripStop[];
  match?: import('@/lib/booking-api-adapter').BookingMatch;
};
