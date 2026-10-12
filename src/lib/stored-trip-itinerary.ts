import { decodePolyline } from '@/utils/decode-polyline';
import { colors } from '@/theme/colors';
export interface ScheduledTripStop {
  id: string;
  sequenceOrder: number;
  stopType: string;
  stopName: string;
  stopAddress: string;
  latitude: number;
  longitude: number;
  plannedArrivalTime?: string | null;
  plannedDepartureTime?: string | null;
}
export function orderedTripStops(stops: ScheduledTripStop[]) {
  return [...stops].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
}
export function restStopsOnSegment(
  stops: ScheduledTripStop[],
  pickupOrder = -Infinity,
  dropoffOrder = Infinity,
) {
  return orderedTripStops(stops).filter(
    (s) =>
      s.stopType === 'INTERMEDIATE_STOP' &&
      s.sequenceOrder >= pickupOrder &&
      s.sequenceOrder < dropoffOrder,
  );
}
export function storedTripMap(trip: {
  stops: ScheduledTripStop[];
  routePolyline?: string | null;
  totalDistanceKm: number;
  totalDurationMinutes: number;
}) {
  const stops = orderedTripStops(trip.stops);
  const location = (s: ScheduledTripStop | undefined) =>
    s
      ? {
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
          label: s.stopName || s.stopAddress,
        }
      : undefined;
  let points: { latitude: number; longitude: number }[] = [];
  try {
    points = decodePolyline(trip.routePolyline ?? '');
  } catch {
    /* Older/malformed routes show markers only. */
  }
  if (
    points.length < 2 ||
    points.some(
      (p) =>
        !Number.isFinite(p.latitude) ||
        !Number.isFinite(p.longitude) ||
        Math.abs(p.latitude) > 90 ||
        Math.abs(p.longitude) > 180,
    )
  )
    points = [];
  return {
    origin: location(stops[0]),
    destination: location(stops[stops.length - 1]),
    route: {
      polyline: points,
      distanceMeters: Number(trip.totalDistanceKm) * 1000,
      durationSeconds: Number(trip.totalDurationMinutes) * 60,
    },
    waypointMarkers: restStopsOnSegment(stops).map((s, i) => ({
      ...location(s)!,
      id: s.id,
      label: String(i + 1),
      role: 'waypoint' as const,
      color: colors.warning,
    })),
  };
}
