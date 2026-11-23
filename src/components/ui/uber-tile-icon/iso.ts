/**
 * Tiny 3/4-view projection helpers for RouteShare's Uber-style 3D service tiles.
 * World axes: x → right (car length), y → toward the viewer, z → up.
 * Camera yawed 25° and pitched slightly down, so upright front faces stay almost
 * frontal (like product renders) instead of the 30° shear of true isometric.
 */
const S = 3.4;
const CX = 32;
const CY = 41;
const YAW = (25 * Math.PI) / 180;
const SIN_PITCH = 0.42;
const COS_PITCH = 0.91;

export type P3 = [number, number, number];

export function project(point: P3): [number, number] {
  return projectAtYaw(point, YAW);
}

export function projectAtYaw([x, y, z]: P3, yaw: number): [number, number] {
  return [
    CX + S * (x * Math.cos(yaw) - y * Math.sin(yaw)),
    CY + S * ((x * Math.sin(yaw) + y * Math.cos(yaw)) * SIN_PITCH - z * COS_PITCH),
  ];
}

type ProjectPoint = (point: P3) => [number, number];

export function poly(points: P3[], projectPoint: ProjectPoint = project): string {
  return points
    .map((p) =>
      projectPoint(p)
        .map((v) => v.toFixed(2))
        .join(','),
    )
    .join(' ');
}

/** Visible faces of an axis-aligned box at (x, y, z) with size (w, d, h). */
export function box(x: number, y: number, z: number, w: number, d: number, h: number) {
  return {
    top: poly([
      [x, y, z + h],
      [x + w, y, z + h],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ]),
    left: poly([
      [x, y + d, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ]),
    right: poly([
      [x + w, y, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x + w, y, z + h],
    ]),
  };
}

/** Circle lying in a plane: 'y' = upright facing front-left, 'x' = upright facing front-right, 'z' = flat. */
export function circle(
  plane: 'x' | 'y' | 'z',
  c: P3,
  r: number,
  n = 28,
  projectPoint = project,
): string {
  const pts: P3[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const a = r * Math.cos(t);
    const b = r * Math.sin(t);
    pts.push(
      plane === 'y'
        ? [c[0] + a, c[1], c[2] + b]
        : plane === 'x'
          ? [c[0], c[1] + a, c[2] + b]
          : [c[0] + a, c[1] + b, c[2]],
    );
  }
  return poly(pts, projectPoint);
}

/**
 * Extrude a flat 2D outline (u → world x, v → world z, upright) by `depth` along y.
 * Side quads are tagged by the edge's outward normal so callers can light them:
 * 'top' (faces up), 'right' (faces +x) or 'dark' (faces down / away).
 */
export function extrude(
  outline: [number, number][],
  y: number,
  depth: number,
  projectPoint = project,
) {
  // Force counter-clockwise winding (v up) so (dv, -du) is the outward normal.
  const area = outline.reduce((sum, [u, v], i) => {
    const [u2, v2] = outline[(i + 1) % outline.length];
    return sum + (u * v2 - u2 * v);
  }, 0);
  const pts = area < 0 ? [...outline].reverse() : outline;
  const back = pts.map(([u, v]) => [u, y, v] as P3);
  const front = pts.map(([u, v]) => [u, y + depth, v] as P3);
  const sides = pts.map(([u, v], i) => {
    const j = (i + 1) % pts.length;
    const [u2, v2] = pts[j];
    const len = Math.hypot(u2 - u, v2 - v) || 1;
    const nu = (v2 - v) / len;
    const nv = -(u2 - u) / len;
    const light: 'top' | 'right' | 'dark' = nv > 0.35 ? 'top' : nu > 0 ? 'right' : 'dark';
    return {
      points: poly([back[i], back[j], front[j], front[i]], projectPoint),
      light,
      depth: v + v2,
    };
  });
  // Paint lower/away faces first so lit faces end up on top.
  sides.sort(
    (a, b) => (a.light === 'dark' ? -1 : 0) - (b.light === 'dark' ? -1 : 0) || a.depth - b.depth,
  );
  return { back: poly(back, projectPoint), sides, front: poly(front, projectPoint) };
}

/** Polygon outline of a regular shape helper (stars, gears). */
export function radial(
  cx: number,
  cy: number,
  radii: number[],
  count: number,
  rotate = -Math.PI / 2,
): [number, number][] {
  const pts: [number, number][] = [];
  const steps = count * radii.length;
  for (let i = 0; i < steps; i++) {
    const t = rotate + (i / steps) * Math.PI * 2;
    const r = radii[i % radii.length];
    pts.push([cx + r * Math.cos(t), cy - r * Math.sin(t)]);
  }
  return pts;
}
