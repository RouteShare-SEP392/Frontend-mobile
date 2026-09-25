import { MapLocation } from '@/constants/map-locations';

const EARTH_RADIUS_METERS = 6371000;

/**
 * Straight-line distance is always shorter than the real driving route —
 * multiplying by this keeps estimates in the right ballpark for VN roads.
 */
export const ESTIMATED_ROUTE_FACTOR = 1.3;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Great-circle ("as the crow flies") distance between two points, in meters. */
export function haversineDistanceMeters(a: MapLocation, b: MapLocation): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}

/** Rough driving distance without calling the routing service. */
export function estimateRoadDistanceMeters(a: MapLocation, b: MapLocation): number {
  return haversineDistanceMeters(a, b) * ESTIMATED_ROUTE_FACTOR;
}
