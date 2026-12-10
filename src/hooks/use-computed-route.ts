import { useEffect, useMemo, useRef } from 'react';
import { useQuery } from '@apollo/client/react';
import { COMPUTE_ROUTE } from '@/graphql/queries/routing.queries';
import { MapLocation } from '@/constants/map-locations';
import { estimateRoadDistanceMeters, haversineDistanceMeters } from '@/lib/geo';
import { decodePolyline } from '@/utils/decode-polyline';
import { mapPerfEnd, mapPerfMark, mapPerfStart } from '@/utils/map-perf-log';
import { simplifyPolyline } from '@/utils/simplify-polyline';

export interface RouteCoordinate {
  latitude: number;
  longitude: number;
}

const ESTIMATED_AVERAGE_SPEED_KMH = 30;
const ROUTE_QUERY_LABEL = 'computeRoute';
const EMPTY_POLYLINE: RouteCoordinate[] = [];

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

export function useComputedRoute(
  origin?: MapLocation,
  destination?: MapLocation,
  enabled = true,
  maxPolylinePoints = 400,
) {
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

  const { data, loading, error, refetch } = useQuery<any>(COMPUTE_ROUTE, {
    variables,
    skip: !hasValidCoords || !enabled,
    fetchPolicy: 'cache-first',
  });

  const routeQueryKey =
    enabled && hasValidCoords ? `${originLat},${originLng}->${destLat},${destLng}` : null;

  useEffect(() => {
    if (!routeQueryKey || queryKeyRef.current === routeQueryKey) return;
    queryKeyRef.current = routeQueryKey;
    mapPerfStart(ROUTE_QUERY_LABEL);
    mapPerfMark(`${ROUTE_QUERY_LABEL}:request`, { enabled: true });
  }, [routeQueryKey]);

  useEffect(() => {
    if (loading || !routeQueryKey || queryKeyRef.current !== routeQueryKey) return;

    const route = data?.computeRoute;
    const rawPoints = route ? routePointsFromResponse(route) : [];
    const isRoadRoute = rawPoints.length > 2;

    if (route && isRoadRoute && !error) {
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
        errorType: error.name,
      });
      return;
    }

    if (route && !isRoadRoute) {
      mapPerfEnd(ROUTE_QUERY_LABEL, {
        source: 'insufficient-geometry',
        points: rawPoints.length,
      });
      return;
    }

    if (!route) {
      mapPerfEnd(ROUTE_QUERY_LABEL, { source: 'empty-response' });
    }
  }, [loading, data, error, routeQueryKey]);

  const route = data?.computeRoute;
  const roadPoints = useMemo(() => (route ? routePointsFromResponse(route) : []), [route]);
  const first = roadPoints[0];
  const last = roadPoints[roadPoints.length - 1];
  // Discard cached or provider geometry for a different pair of endpoints.
  const matchesEndpoints =
    origin &&
    destination &&
    first &&
    last &&
    haversineDistanceMeters(origin, { ...first, label: '' }) <= 150 &&
    haversineDistanceMeters(destination, { ...last, label: '' }) <= 150;
  const hasRoadRoute =
    enabled && hasValidCoords && !error && roadPoints.length > 2 && Boolean(matchesEndpoints);
  const routeUnavailable = enabled && hasValidCoords && !loading && !hasRoadRoute;

  const polyline = useMemo(
    () => (hasRoadRoute ? simplifyPolyline(roadPoints, maxPolylinePoints) : EMPTY_POLYLINE),
    [hasRoadRoute, roadPoints, maxPolylinePoints],
  );

  const state = { loading, error, refetch, routeUnavailable, polyline, origin, destination };

  if (hasRoadRoute) {
    return {
      ...state,
      distanceMeters: route.distanceMeters as number,
      durationSeconds: route.durationSeconds as number,
      isEstimated: false,
    };
  }

  const estimatedDistanceMeters =
    origin && destination && hasValidCoords ? estimateRoadDistanceMeters(origin, destination) : 0;
  const estimatedDurationSeconds =
    (estimatedDistanceMeters / 1000 / ESTIMATED_AVERAGE_SPEED_KMH) * 3600;

  return {
    ...state,
    distanceMeters: estimatedDistanceMeters,
    durationSeconds: estimatedDurationSeconds,
    isEstimated: true,
  };
}
