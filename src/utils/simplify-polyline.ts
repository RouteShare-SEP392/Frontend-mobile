/**
 * Reduce polyline point density for WebView and map rendering.
 * Used to optimize preview performance on mobile by skipping intermediate vertices.
 */
export function simplifyPolyline<T extends { latitude: number; longitude: number }>(
  points: T[],
  maxPoints = 120,
): T[] {
  if (!points || points.length <= maxPoints) {
    return points || [];
  }

  const step = Math.ceil(points.length / maxPoints);
  const simplified: T[] = [];

  for (let i = 0; i < points.length; i += step) {
    simplified.push(points[i]);
  }

  const last = points[points.length - 1];
  if (simplified[simplified.length - 1] !== last) {
    simplified.push(last);
  }

  return simplified;
}
