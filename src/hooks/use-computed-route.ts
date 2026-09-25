import { useQuery } from '@apollo/client/react';
import { COMPUTE_ROUTE } from '@/graphql/queries/routing.queries';
import { MapLocation } from '@/constants/map-locations';

export interface RouteCoordinate {
  latitude: number;
  longitude: number;
}

export function useComputedRoute(origin: MapLocation, destination: MapLocation) {
  const { data, loading, error } = useQuery<any>(COMPUTE_ROUTE, {
    variables: {
      origin: { latitude: origin.latitude, longitude: origin.longitude },
      destination: { latitude: destination.latitude, longitude: destination.longitude },
    },
    fetchPolicy: 'cache-first',
  });

  const route = data?.computeRoute;
  const polyline: RouteCoordinate[] =
    route?.points && route.points.length > 0
      ? route.points
      : [
          { latitude: origin.latitude, longitude: origin.longitude },
          { latitude: destination.latitude, longitude: destination.longitude },
        ];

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
