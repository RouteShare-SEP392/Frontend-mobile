/** Types map 1-1 với GraphQL `tripDetail` response từ Backend. */

export interface TripDetailStop {
  id: string;
  sequenceOrder: number;
  stopName: string;
  stopAddress: string;
  stopType: 'ORIGIN' | 'INTERMEDIATE_STOP' | 'DESTINATION';
  latitude: number;
  longitude: number;
  plannedArrivalTime: string;
  plannedDepartureTime: string;
}

export interface TripDetailDriver {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  ratingAsDriver: number;
  reviewCountAsDriver?: number;
  totalRidesAsDriver: number;
  phone: string | null;
}

export interface TripDetailVehicle {
  id: string;
  make: string;
  model: string;
  plateNumber: string;
  color: string;
  photoUrl: string | null;
  /** CAR_4_SEATS | CAR_7_SEATS | MOTORBIKE (returned by TRIP_DETAIL). */
  vehicleType?: string | null;
}

export interface TripDetailPricing {
  id: string;
  baseCostPerKm: number;
  totalEstimatedFare: number;
}

export interface TripDetail {
  bookingPointPolicy?: import('@/lib/booking-point-policy').BookingPointPolicy | null;
  recurringTemplateId?: string | null;
  recurringOccurrenceId?: string | null;
  revision: number;
  originalDepartureTime?: string | null;
  replacementTripId?: string | null;
  routePolyline?: string | null;
  id: string;
  departureTime: string;
  estimatedArrivalTime: string;
  totalSeatsOffered: number;
  availableSeats: number;
  luggageAllowed: string;
  isInstantBooking: boolean;
  totalDistanceKm: number;
  totalDurationMinutes: number;
  status: string;
  cancellationReason?: string | null;
  driverNotes: string | null;
  driver: TripDetailDriver | null;
  vehicle: TripDetailVehicle | null;
  stops: TripDetailStop[];
  pricing: TripDetailPricing | null;
}
