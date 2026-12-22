import type { Feature, Polygon, MultiPolygon } from 'geojson';
import type { GoongCoordinate } from '@/components/map/goong-map.types';
const R = 6371008.8,
  rad = Math.PI / 180;
const valid = (p: GoongCoordinate) =>
  p &&
  Number.isFinite(p.latitude) &&
  Number.isFinite(p.longitude) &&
  Math.abs(p.latitude) <= 90 &&
  Math.abs(p.longitude) <= 180;
const distance = (a: GoongCoordinate, b: GoongCoordinate) =>
  2 *
  Math.asin(
    Math.min(
      1,
      Math.sqrt(
        Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
          Math.cos(a.latitude * rad) *
            Math.cos(b.latitude * rad) *
            Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2,
      ),
    ),
  );
const bearing = (a: GoongCoordinate, b: GoongCoordinate) =>
  Math.atan2(
    Math.sin((b.longitude - a.longitude) * rad) * Math.cos(b.latitude * rad),
    Math.cos(a.latitude * rad) * Math.sin(b.latitude * rad) -
      Math.sin(a.latitude * rad) *
        Math.cos(b.latitude * rad) *
        Math.cos((b.longitude - a.longitude) * rad),
  );
/** Đo đến đoạn tuyến trên mặt cầu, không chỉ đến vertex hoặc bounding box.
 * FE hỗ trợ chọn trực quan; PostGIS geography là kiểm tra authoritative khi đăng.
 */
export function nearestRoutePoint(
  point: GoongCoordinate,
  route: readonly GoongCoordinate[],
): { point: GoongCoordinate; distanceMeters: number } {
  if (!valid(point) || route.length < 2 || route.some((p) => !valid(p)))
    throw new Error('Tuyến tham chiếu không hợp lệ.');
  let nearest = route[0],
    best = Infinity;
  for (let i = 0; i < route.length - 1; i++) {
    const a = route[i],
      b = route[i + 1],
      segment = distance(a, b),
      theta = bearing(a, b),
      delta = distance(a, point);
    const along = Math.atan2(
      Math.sin(delta) * Math.cos(bearing(a, point) - theta),
      Math.cos(delta),
    );
    let candidate: GoongCoordinate;
    if (segment < 1e-12 || along <= 0) candidate = a;
    else if (along >= segment) candidate = b;
    else {
      const phi = a.latitude * rad,
        lambda = a.longitude * rad;
      const lat = Math.asin(
        Math.sin(phi) * Math.cos(along) + Math.cos(phi) * Math.sin(along) * Math.cos(theta),
      );
      const lon =
        lambda +
        Math.atan2(
          Math.sin(theta) * Math.sin(along) * Math.cos(phi),
          Math.cos(along) - Math.sin(phi) * Math.sin(lat),
        );
      candidate = { latitude: lat / rad, longitude: ((lon / rad + 540) % 360) - 180 };
    }
    const d = distance(candidate, point) * R;
    if (d < best) {
      best = d;
      nearest = candidate;
    }
  }
  return { point: nearest, distanceMeters: best };
}
export function parseAllowedArea(raw: string): Feature<Polygon | MultiPolygon> {
  const value = JSON.parse(raw);
  if (
    value?.type !== 'Feature' ||
    !['Polygon', 'MultiPolygon'].includes(value.geometry?.type) ||
    !Array.isArray(value.geometry.coordinates) ||
    !value.geometry.coordinates.length
  )
    throw new Error('Không thể tải vùng chọn điểm dừng.');
  const polygons =
    value.geometry.type === 'Polygon' ? [value.geometry.coordinates] : value.geometry.coordinates;
  for (const polygon of polygons) {
    if (!Array.isArray(polygon) || !polygon.length) throw new Error('Vùng chọn không hợp lệ.');
    for (const ring of polygon) {
      if (
        !Array.isArray(ring) ||
        ring.length < 4 ||
        ring.some(
          (p: number[]) =>
            !Array.isArray(p) ||
            p.length < 2 ||
            !p.every(Number.isFinite) ||
            Math.abs(p[0]) > 180 ||
            Math.abs(p[1]) > 90,
        )
      )
        throw new Error('Vùng chọn không hợp lệ.');
    }
  }
  return value;
}

/** Dùng cùng polygon được vẽ để màu ghim khớp vùng nhìn thấy, không lệch vì mô hình khoảng cách FE. */
export function isPointInAllowedArea(
  point: GoongCoordinate,
  area: Feature<Polygon | MultiPolygon>,
): boolean {
  if (!valid(point)) return false;
  const ringState = (ring: number[][]): 'inside' | 'outside' | 'boundary' => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const ax = ((ring[j][0] - point.longitude + 540) % 360) - 180,
        ay = ring[j][1] - point.latitude;
      const bx = ((ring[i][0] - point.longitude + 540) % 360) - 180,
        by = ring[i][1] - point.latitude;
      const cross = ax * by - bx * ay;
      if (
        Math.abs(cross) < 1e-10 &&
        Math.min(ax, bx) <= 1e-10 &&
        Math.max(ax, bx) >= -1e-10 &&
        Math.min(ay, by) <= 1e-10 &&
        Math.max(ay, by) >= -1e-10
      )
        return 'boundary';
      if (ay > 0 !== by > 0 && ((bx - ax) * -ay) / (by - ay) + ax > 0) inside = !inside;
    }
    return inside ? 'inside' : 'outside';
  };
  const polygons =
    area.geometry.type === 'Polygon' ? [area.geometry.coordinates] : area.geometry.coordinates;
  return polygons.some((polygon) => {
    const outer = ringState(polygon[0]);
    if (outer === 'outside') return false;
    if (outer === 'boundary') return true;
    const holes = polygon.slice(1).map(ringState);
    return !holes.includes('inside');
  });
}

/** Leg i ends at stop i (or the destination). Prefer the first pass on ties. */
export function waypointInsertionIndex(
  point: GoongCoordinate,
  legs: readonly { points: readonly GoongCoordinate[] }[],
) {
  let index = 0;
  let closest = Infinity;
  legs.forEach((leg, i) => {
    const { distanceMeters } = nearestRoutePoint(point, leg.points);
    if (distanceMeters < closest) {
      index = i;
      closest = distanceMeters;
    }
  });
  return index;
}
