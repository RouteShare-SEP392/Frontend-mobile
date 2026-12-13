import { TripDetail } from './trip-detail';

export interface TripSearchMatchGql {
  pickupWalk?: import('@/lib/walking').Walk | null;
  dropoffWalk?: import('@/lib/walking').Walk | null;
  isBestMatch: boolean;
  nearestPickupDistanceKm: number;
  nearestDropoffDistanceKm: number;
  nearestPickupLabel: string;
  trip: TripDetail;
}

export interface SearchTripsResponse {
  searchTrips: TripSearchMatchGql[];
}

export interface SearchTripsInputGql {
  origin: {
    latitude: number;
    longitude: number;
  };
  destination: {
    latitude: number;
    longitude: number;
  };
  departureTime: string;
  seatsNeeded: number;
  timeWindowMinutes?: number;
  maxPickupRadiusKm?: number;
  maxDropoffRadiusKm?: number;
}
