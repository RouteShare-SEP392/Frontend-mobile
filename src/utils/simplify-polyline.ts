type LatLng = { latitude: number; longitude: number };

/** ~1 m in degrees at Vietnam's latitudes; keeps turns at intersections. */
const BASE_TOLERANCE_DEG = 0.00001;
const MAX_TOLERANCE_DEG = 0.001;

/**
 * Douglas–Peucker simplification. Keeps shape-defining points (turns) instead of
 * sampling every Nth index. Tolerance is capped at roughly 100 m;
 * the point budget is best effort when more detail is needed at that limit.
 */
export function simplifyPolyline<T extends LatLng>(points: T[], maxPoints = 120): T[] {
  if (!points || points.length <= maxPoints) {
    return points || [];
  }
  let tolerance = BASE_TOLERANCE_DEG;
  let result = douglasPeucker(points, tolerance);
  while (result.length > maxPoints && tolerance < MAX_TOLERANCE_DEG) {
    tolerance = Math.min(tolerance * 2, MAX_TOLERANCE_DEG);
    result = douglasPeucker(points, tolerance);
  }
  return result;
}

function douglasPeucker<T extends LatLng>(points: T[], tolerance: number): T[] {
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack: [number, number][] = [[0, points.length - 1]];
  const sqTolerance = tolerance * tolerance;

  while (stack.length > 0) {
    const [start, end] = stack.pop()!;
    let maxSqDist = 0;
    let index = -1;
    for (let i = start + 1; i < end; i += 1) {
      const d = sqSegmentDistance(points[i], points[start], points[end]);
      if (d > maxSqDist) {
        maxSqDist = d;
        index = i;
      }
    }
    if (index !== -1 && maxSqDist > sqTolerance) {
      keep[index] = 1;
      stack.push([start, index], [index, end]);
    }
  }

  const out: T[] = [];
  for (let i = 0; i < points.length; i += 1) if (keep[i]) out.push(points[i]);
  return out;
}

function sqSegmentDistance(p: LatLng, a: LatLng, b: LatLng): number {
  let x = a.longitude;
  let y = a.latitude;
  let dx = b.longitude - x;
  let dy = b.latitude - y;
  if (dx !== 0 || dy !== 0) {
    const t = ((p.longitude - x) * dx + (p.latitude - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = b.longitude;
      y = b.latitude;
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }
  dx = p.longitude - x;
  dy = p.latitude - y;
  return dx * dx + dy * dy;
}
