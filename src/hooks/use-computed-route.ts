import { useQuery } from '@apollo/client/react';
import { COMPUTE_ROUTE } from '@/graphql/queries/routing.queries';
import { MapLocation } from '@/constants/map-locations';
import { estimateRoadDistanceMeters } from '@/lib/geo';

export interface RouteCoordinate {
  latitude: number;
  longitude: number;
}

// A car can't average highway speed through city traffic/lights.
const ESTIMATED_AVERAGE_SPEED_KMH = 30;

export function useComputedRoute(origin: MapLocation, destination: MapLocation) {
  const { data, loading, error } = useQuery<any>(COMPUTE_ROUTE, {
    variables: {
      origin: { latitude: origin.latitude, longitude: origin.longitude },
      destination: { latitude: destination.latitude, longitude: destination.longitude },
    },
    fetchPolicy: 'cache-first',
  });

  const route = data?.computeRoute;
  const hasRoute = Boolean(route && route.polyline?.length);

  if (hasRoute) {
    return {
      loading,
      error,
      polyline: route.polyline as RouteCoordinate[],
      distanceMeters: route.distanceMeters,
      durationSeconds: route.durationSeconds,
      isEstimated: false,
      origin,
      destination,
    };
  }

  // Backend routing is unavailable (query failed or returned nothing) —
  // fall back to a straight line, but still give a rough, clearly-labeled
  // distance/duration estimate instead of silently showing 0.
  const estimatedDistanceMeters = estimateRoadDistanceMeters(origin, destination);
  const estimatedDurationSeconds =
    (estimatedDistanceMeters / 1000 / ESTIMATED_AVERAGE_SPEED_KMH) * 3600;

  return {
    loading,
    error,
    polyline: [
      { latitude: origin.latitude, longitude: origin.longitude },
      { latitude: destination.latitude, longitude: destination.longitude },
    ] as RouteCoordinate[],
    distanceMeters: estimatedDistanceMeters,
    durationSeconds: estimatedDurationSeconds,
    isEstimated: true,
    origin,
    destination,
  };
}
