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
      title: s.stopName || s.stopAddress,
      detail: s.stopName && s.stopAddress !== s.stopName ? s.stopAddress : undefined,
      ...location(s)!,
      label: String(i + 1),
      id: s.id,
      variant: 'rest-dot' as const,
      role: 'waypoint' as const,
      color: colors.warning,
    })),
  };
}

type RoutePoint = { latitude: number; longitude: number };

/** Visual clipping only. Ambiguous or missing matches leave the route as context. */
export function savedBookingSegment(route: RoutePoint[], pickup: RoutePoint, dropoff: RoutePoint) {
  const locate = (point: RoutePoint) => {
    const matches: { position: number; distance: number; point: RoutePoint }[] = [];
    const scale = Math.cos((point.latitude * Math.PI) / 180);
    for (let index = 0; index < route.length - 1; index++) {
      const from = route[index];
      const to = route[index + 1];
      const x = (to.longitude - from.longitude) * scale;
      const y = to.latitude - from.latitude;
      if (x === 0 && y === 0) continue;
      const fraction = Math.max(
        0,
        Math.min(
          1,
          ((point.longitude - from.longitude) * scale * x + (point.latitude - from.latitude) * y) /
            (x * x + y * y),
        ),
      );
      const snapped = {
        latitude: from.latitude + fraction * (to.latitude - from.latitude),
        longitude: from.longitude + fraction * (to.longitude - from.longitude),
      };
      const distance = Math.hypot(
        (point.longitude - snapped.longitude) * scale,
        point.latitude - snapped.latitude,
      );
      matches.push({ position: index + fraction, distance, point: snapped });
    }
    matches.sort((a, b) => a.distance - b.distance);
    const best = matches[0];
    if (
      !best ||
      best.distance > 0.00005 ||
      matches.some(
        (match) =>
          match.distance <= best.distance + 0.000005 &&
          Math.abs(match.position - best.position) > 1,
      )
    )
      return undefined;
    return best;
  };
  const start = locate(pickup);
  const end = locate(dropoff);
  if (!start || !end || start.position >= end.position) return [];
  return [
    start.point,
    ...route.slice(Math.floor(start.position) + 1, Math.ceil(end.position)),
    end.point,
  ];
}
