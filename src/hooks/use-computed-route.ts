import { useMemo } from 'react';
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

export function useComputedRoute(origin?: MapLocation, destination?: MapLocation) {
  const originLat = origin?.latitude;
  const originLng = origin?.longitude;
  const destLat = destination?.latitude;
  const destLng = destination?.longitude;

  const hasValidCoords =
    typeof originLat === 'number' &&
    typeof originLng === 'number' &&
    typeof destLat === 'number' &&
    typeof destLng === 'number';

  const variables = useMemo(() => {
    if (!hasValidCoords) return undefined;
    return {
      origin: { latitude: originLat, longitude: originLng },
      destination: { latitude: destLat, longitude: destLng },
    };
  }, [hasValidCoords, originLat, originLng, destLat, destLng]);

  const { data, loading, error } = useQuery<any>(COMPUTE_ROUTE, {
    variables,
    skip: !hasValidCoords,
    fetchPolicy: 'cache-first',
  });

  const route = data?.computeRoute;
  const hasRoute = Boolean(route?.points && route.points.length > 0);

  const polyline: RouteCoordinate[] = useMemo(() => {
    if (hasRoute) {
      return route.points;
    }
    if (hasValidCoords) {
      return [
        { latitude: originLat!, longitude: originLng! },
        { latitude: destLat!, longitude: destLng! },
      ];
    }
    return [];
  }, [hasRoute, route?.points, hasValidCoords, originLat, originLng, destLat, destLng]);

  if (hasRoute) {
    return {
      loading,
      error,
      polyline,
      distanceMeters: route.distanceMeters as number,
      durationSeconds: route.durationSeconds as number,
      isEstimated: false,
      origin,
      destination,
    };
  }

  // Backend routing is unavailable (query failed or returned nothing) —
  // fall back to a straight line, but still give a rough, clearly-labeled
  // distance/duration estimate instead of silently showing 0.
  const estimatedDistanceMeters =
    origin && destination && hasValidCoords ? estimateRoadDistanceMeters(origin, destination) : 0;
  const estimatedDurationSeconds =
    (estimatedDistanceMeters / 1000 / ESTIMATED_AVERAGE_SPEED_KMH) * 3600;

  return {
    loading,
    error,
    polyline,
    distanceMeters: estimatedDistanceMeters,
    durationSeconds: estimatedDurationSeconds,
    isEstimated: true,
    origin,
    destination,
  };
}
