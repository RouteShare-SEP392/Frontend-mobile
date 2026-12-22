import type { GoongCoordinate, GoongMapMarker } from '@/components/map/goong-map.types';
import { nearestRoutePoint } from './route-proximity';

// Only adjust the rendered center within GPS/geometry tolerance.
const DISPLAY_TOLERANCE_METERS = 10;
export function restMapOverlay(
  input: GoongMapMarker[],
  route: GoongCoordinate[],
  lines?: GoongCoordinate[][],
) {
  if (route.length < 2 || !input.some((m) => m.variant === 'rest-dot'))
    return { markers: input, accessLines: lines };
  const connectors: GoongCoordinate[][] = [];
  const markers = input.map((m) => {
    if (m.variant !== 'rest-dot') return m;
    const nearest = nearestRoutePoint(m, route);
    if (nearest.distanceMeters <= DISPLAY_TOLERANCE_METERS)
      return { ...m, latitude: nearest.point.latitude, longitude: nearest.point.longitude };
    if (!m.hideRestConnector) connectors.push([m, nearest.point]);
    return m;
  });
  return { markers, accessLines: connectors.length ? [...(lines ?? []), ...connectors] : lines };
}
