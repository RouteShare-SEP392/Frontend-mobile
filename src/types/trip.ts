export interface GeoAddress {
  label: string;
  latitude: number;
  longitude: number;
}

export interface Driver {
  id: string;
  name: string;
  avatarUrl?: string;
  initials: string;
  rating: number;
  reviewCount?: number;
  completedTripsCount?: number;
  phone: string;
  vehicleName: string;
  vehiclePlate: string;
  vehicleColor?: string;
  /** Signed URL of the vehicle photo, when the driver uploaded one. */
  vehiclePhotoUrl?: string | null;
  isVerified: boolean;
}

export interface TripSearchResult {
  id: string;
  tripCode: string;
  driver: Driver;
  departureTime: string;
  timeFlexibility: string;
  routeDeviation: string;
  // No price here on purpose: the list shows one system estimate; the exact
  // per-driver fare is calculated only when the trip detail is opened.
  pickupPoint: string;
  dropoffPoint: string;
  availableSeats: number;
  totalDistanceKm: number;
  isBestMatch?: boolean;
}

/** A stop on the driver's route where passengers may be picked up / dropped off. */
export interface TripStop {
  sequenceOrder?: number;
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  /** Estimated time the driver reaches this stop, "HH:MM". */
  time: string;
  /** Road distance from the driver's origin to this stop. */
  distanceFromStartKm: number;
}
