import { useMemo } from 'react';
import { useQuery } from '@apollo/client/react';
import { COMPUTE_ROUTE } from '@/graphql/queries/routing.queries';
import { MapLocation } from '@/constants/map-locations';

export interface RouteCoordinate {
  latitude: number;
  longitude: number;
}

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

  const polyline: RouteCoordinate[] = useMemo(() => {
    if (route?.points && route.points.length > 0) {
      return route.points;
    }
    if (hasValidCoords) {
      return [
        { latitude: originLat!, longitude: originLng! },
        { latitude: destLat!, longitude: destLng! },
      ];
    }
    return [];
  }, [route?.points, hasValidCoords, originLat, originLng, destLat, destLng]);

  return {
    loading,
    error,
    polyline,
    distanceMeters: route?.distanceMeters ?? 0,
    durationSeconds: route?.durationSeconds ?? 0,
    origin,
    destination,
  };
}
