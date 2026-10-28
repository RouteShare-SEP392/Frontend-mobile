export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface SchematicPoint {
  x: number;
  y: number;
}

/** Fit lat/lng into a padded box (Grab-style schematic, no tiles). */
export function projectRouteToSchematic(
  points: LatLng[],
  width: number,
  height: number,
  padding = 28,
): SchematicPoint[] {
  if (width <= 0 || height <= 0 || points.length === 0) return [];

  const lats = points.map((p) => p.latitude);
  const lngs = points.map((p) => p.longitude);
  let minLat = Math.min(...lats);
  let maxLat = Math.max(...lats);
  let minLng = Math.min(...lngs);
  let maxLng = Math.max(...lngs);

  const latSpan = Math.max(maxLat - minLat, 0.002);
  const lngSpan = Math.max(maxLng - minLng, 0.002);
  minLat -= latSpan * 0.08;
  maxLat += latSpan * 0.08;
  minLng -= lngSpan * 0.08;
  maxLng += lngSpan * 0.08;

  const innerW = Math.max(1, width - padding * 2);
  const innerH = Math.max(1, height - padding * 2);

  return points.map((p) => {
    const x = padding + ((p.longitude - minLng) / (maxLng - minLng)) * innerW;
    const y = padding + (1 - (p.latitude - minLat) / (maxLat - minLat)) * innerH;
    return { x, y };
  });
}

export function schematicPolyline(points: SchematicPoint[]): string {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
}
