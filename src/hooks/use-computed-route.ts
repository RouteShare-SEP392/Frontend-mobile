import { useEffect, useMemo, useRef } from 'react';
import { useQuery } from '@apollo/client/react';
import { COMPUTE_ROUTE } from '@/graphql/queries/routing.queries';
import { MapLocation } from '@/constants/map-locations';
import { estimateRoadDistanceMeters } from '@/lib/geo';
import { decodePolyline } from '@/utils/decode-polyline';
import { mapPerfEnd, mapPerfMark, mapPerfStart } from '@/utils/map-perf-log';
import { simplifyPolyline } from '@/utils/simplify-polyline';

export interface RouteCoordinate {
  latitude: number;
  longitude: number;
}

const ESTIMATED_AVERAGE_SPEED_KMH = 30;
const ROUTE_QUERY_LABEL = 'computeRoute';

function routePointsFromResponse(route: {
  points?: RouteCoordinate[];
  polyline?: string;
}): RouteCoordinate[] {
  if (route.points && route.points.length > 2) {
    return route.points;
  }
  if (route.polyline) {
    const decoded = decodePolyline(route.polyline);
    if (decoded.length > 2) return decoded;
  }
  if (route.points && route.points.length > 0) {
    return route.points;
  }
  return [];
}

export function useComputedRoute(origin?: MapLocation, destination?: MapLocation) {
  const originLat = origin?.latitude;
  const originLng = origin?.longitude;
  const destLat = destination?.latitude;
  const destLng = destination?.longitude;
  const queryKeyRef = useRef<string | null>(null);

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

  const routeQueryKey = hasValidCoords ? `${originLat},${originLng}->${destLat},${destLng}` : null;

  useEffect(() => {
    if (!routeQueryKey || queryKeyRef.current === routeQueryKey) return;
    queryKeyRef.current = routeQueryKey;
    mapPerfStart(ROUTE_QUERY_LABEL);
    mapPerfMark(`${ROUTE_QUERY_LABEL}:request`, {
      origin: `${originLat?.toFixed(4)},${originLng?.toFixed(4)}`,
      destination: `${destLat?.toFixed(4)},${destLng?.toFixed(4)}`,
    });
  }, [routeQueryKey, originLat, originLng, destLat, destLng]);

  useEffect(() => {
    if (loading || !routeQueryKey || queryKeyRef.current !== routeQueryKey) return;

    const route = data?.computeRoute;
    const rawPoints = route ? routePointsFromResponse(route) : [];
    const isRoadRoute = rawPoints.length > 2;

    if (route && isRoadRoute) {
      mapPerfEnd(ROUTE_QUERY_LABEL, {
        points: rawPoints.length,
        distanceKm: route.distanceKm,
        source: 'road-network',
      });
      return;
    }

    if (error) {
      mapPerfEnd(ROUTE_QUERY_LABEL, {
        source: 'error',
        message: error.message,
      });
      mapPerfMark(`${ROUTE_QUERY_LABEL}:fallback`, {
        reason: 'GraphQL error — drawing straight line estimate',
      });
      return;
    }

    if (route && !isRoadRoute) {
      mapPerfEnd(ROUTE_QUERY_LABEL, {
        source: 'straight-line-api',
        points: rawPoints.length,
      });
      mapPerfMark(`${ROUTE_QUERY_LABEL}:fallback`, {
        reason: 'API returned only 2 points — check Backend GOONG_API_KEY / port 3001',
      });
      return;
    }

    if (!route) {
      mapPerfEnd(ROUTE_QUERY_LABEL, { source: 'empty-response' });
    }
  }, [loading, data, error, routeQueryKey]);

  const route = data?.computeRoute;
  const roadPoints = useMemo(() => (route ? routePointsFromResponse(route) : []), [route]);
  const hasRoadRoute = roadPoints.length > 2;

  const polyline: RouteCoordinate[] = useMemo(() => {
    if (hasRoadRoute) {
      return simplifyPolyline(roadPoints, 80);
    }
    // Do not draw a misleading straight line while the routing API is still loading.
    if (loading) {
      return [];
    }
    if (hasValidCoords) {
      return [
        { latitude: originLat!, longitude: originLng! },
        { latitude: destLat!, longitude: destLng! },
      ];
    }
    return [];
  }, [hasRoadRoute, roadPoints, loading, hasValidCoords, originLat, originLng, destLat, destLng]);

  if (hasRoadRoute) {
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
