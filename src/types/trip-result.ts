import type { TripSearchResult } from '@/types/trip';
export interface NearestPickup {
  label: string;
  time: string;
  distanceKm: number;
}

export type EstimatedFareDetails = {
  distanceMeters?: number | null;
  costPerKm?: string | null;
  pickupSurchargeVnd?: number | null;
  platformFeePercent?: string | null;
  baseAmount: string;
  platformFee: string;
  discountAmount: string;
  roundingAdjustment: string;
};

export type TripResult = TripSearchResult & {
  routeRevision?: number;
  routeStops?: import('@/types/trip-detail').TripDetailStop[];
  options?: TripResult[];
  hasMoreStopChoices?: boolean;
  suggestionRank?: number;
  missingOption?: boolean;
  hasStopChoices?: boolean;
  meetingDropoff?: string;
  fareEstimate?: {
    payable: string;
    details?: EstimatedFareDetails | null;
    discountPercent: number;
    seats: number;
    pickup?: string;
    dropoff?: string;
  };
  bookingPointPolicy?: import('@/lib/booking-point-policy').BookingPointPolicy | null;
  recurringTemplateId?: string | null;
  /** ISO datetime of this departure (date + time — never time alone). */
  departureAt: string;
  nearestPickup: NearestPickup;
  requestedPickupLabel?: string;
  dropoffAccessDistanceKm?: number;
  pickupWalk?: import('@/lib/walking').Walk | null;
  dropoffWalk?: import('@/lib/walking').Walk | null;
  /** CAR_4_SEATS | CAR_7_SEATS | MOTORBIKE; undefined when the trip has no vehicle attached. */
  vehicleType?: string;
  luggageAllowed?: string;
  scheduledRestStops?: import('@/lib/stored-trip-itinerary').ScheduledTripStop[];
  match?: import('@/lib/booking-api-adapter').BookingMatch;
};
