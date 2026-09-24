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
  reviewCount: number;
  completedTripsCount?: number;
  phone: string;
  vehicleName: string;
  vehiclePlate: string;
  vehicleColor?: string;
  isVerified: boolean;
}

export interface TripSearchResult {
  id: string;
  tripCode: string;
  driver: Driver;
  departureTime: string;
  timeFlexibility: string;
  routeDeviation: string;
  pricePerSeat: number;
  pickupPoint: string;
  dropoffPoint: string;
  availableSeats: number;
  totalDistanceKm: number;
  pricePerKm: number;
  isBestMatch?: boolean;
}
