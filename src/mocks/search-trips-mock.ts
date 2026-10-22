import { MapLocation } from '@/constants/map-locations';
import { MOCK_TRIPS } from '@/mocks/trip-mock-data';
import { getMockTripStops } from '@/mocks/trip-stops-mock-data';
import { indexOfNearestStop, stopDistanceKm } from '@/lib/trip-stops';
import { toLocalDateTime } from '@/lib/format-date';
import { TripSearchResult } from '@/types/trip';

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

/** Departures earlier than the requested time by at most this much still count. */
const EARLY_TOLERANCE_MIN = 30;

/**
 * Mock trips repeat daily at their `departureTime`. The departure returned is
 * the first one not earlier than the requested time (minus a small tolerance)
 * — e.g. a 15:15 Friday search gets the 07:30 Saturday departure.
 */
export function mockTripDepartureAt(
  trip: TripSearchResult,
  departureDate: string,
  requestedTime: string,
): Date {
  const requested = toLocalDateTime(departureDate, requestedTime);
  const earliest = requested.getTime() - EARLY_TOLERANCE_MIN * 60 * 1000;
  const candidate = toLocalDateTime(departureDate, trip.departureTime);
  if (candidate.getTime() < earliest) candidate.setDate(candidate.getDate() + 1);
  return candidate;
}

/**
 * Mock of the search response. The matching step already knows which of the
 * driver's stops is closest to the passenger, so the list gets that ONE stop
 * (no full stop list, no prices — those stay on the detail screen).
 */
export function mockSearchTrips(
  origin: MapLocation,
  departureDate: string,
  requestedTime: string,
): TripResult[] {
  return MOCK_TRIPS.map((trip) => {
    const stops = getMockTripStops(trip.id);
    // The last stop is drop-off only.
    const nearest = stops[indexOfNearestStop(stops, origin, 0, stops.length - 2)];
    return {
      ...trip,
      departureAt: mockTripDepartureAt(trip, departureDate, requestedTime).toISOString(),
      nearestPickup: {
        label: nearest.label,
        time: nearest.time,
        distanceKm: stopDistanceKm(nearest, origin),
      },
    };
  });
}
