import type { VehicleFilter } from '@/stores/use-search-store';

const SEARCH_VEHICLE_TYPES = {
  CAR: ['CAR_4_SEATS', 'CAR_7_SEATS'],
  MOTORBIKE: ['MOTORBIKE'],
} as const;

export interface BookingPoint {
  latitude: number;
  longitude: number;
}

export interface BookingMatch {
  segmentPolyline?: string | null;
  pickupWalk?: import('@/lib/walking').Walk | null;
  dropoffWalk?: import('@/lib/walking').Walk | null;
  pickupTripLegId: string;
  pickupFraction: string;
  pickupLatitude: number;
  pickupLongitude: number;
  plannedPickupTime: string;
  dropoffTripLegId: string;
  dropoffFraction: string;
  dropoffLatitude: number;
  dropoffLongitude: number;
  plannedDropoffTime: string;
  availableSeatsOnSegment: number;
}

function validPoint(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  );
}

export function adaptBookingMatch(value: BookingMatch & { trip?: unknown }): BookingMatch {
  const { trip: _trip, ...match } = value;
  if (
    !validPoint(match.pickupLatitude, match.pickupLongitude) ||
    !validPoint(match.dropoffLatitude, match.dropoffLongitude) ||
    !match.pickupTripLegId ||
    !match.dropoffTripLegId ||
    !/^(?:0(?:\.\d{1,9})?|1(?:\.0{1,9})?)$/.test(match.pickupFraction) ||
    !/^(?:0(?:\.\d{1,9})?|1(?:\.0{1,9})?)$/.test(match.dropoffFraction) ||
    !Number.isFinite(Date.parse(match.plannedPickupTime)) ||
    !Number.isFinite(Date.parse(match.plannedDropoffTime)) ||
    !Number.isInteger(match.availableSeatsOnSegment) ||
    match.availableSeatsOnSegment < 0
  )
    throw new Error('Dữ liệu chặng của chuyến đi không hợp lệ.');
  return match;
}

export function bookingSearchInput(
  origin: BookingPoint,
  destination: BookingPoint,
  departureTime: string,
  seatsNeeded: number,
  vehicleFilter: VehicleFilter = 'ALL',
  expanded = false,
) {
  if (
    !validPoint(origin.latitude, origin.longitude) ||
    !validPoint(destination.latitude, destination.longitude) ||
    !Number.isFinite(Date.parse(departureTime)) ||
    !Number.isInteger(seatsNeeded) ||
    seatsNeeded < 1 ||
    seatsNeeded > 4
  )
    throw new Error('Điểm tìm chuyến hoặc thời gian không hợp lệ.');
  return {
    origin,
    destination,
    departureTime,
    seatsNeeded,
    ...(expanded ? { timeWindowMinutes: 360, maxPickupRadiusKm: 5, maxDropoffRadiusKm: 5 } : {}),
    ...(vehicleFilter === 'ALL' ? {} : { vehicleTypes: SEARCH_VEHICLE_TYPES[vehicleFilter] }),
  };
}
