/**
 * White sedan for the Uber-style tiles (dev-only), drawn in the shared 3/4 projection.
 * The side profile is sampled from Bézier curves (rounded bumpers, sloped hood,
 * raked windshield, curved roof) and extruded across the car's width; wheels sit in
 * dark arches, and glass, mirror, door line, grille and lights add recognisable detail.
 */
import React, { useId } from 'react';
import { Defs, LinearGradient, Polygon, Polyline, Stop } from 'react-native-svg';
import { art } from '@/theme/tokens';
import { circle, extrude, poly, type P3 } from './iso';

type Pt = [number, number];

/** Sample a quadratic Bézier from a to b with control c (excludes the end point). */
function quad(a: Pt, c: Pt, b: Pt, steps = 6): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const k = 1 - t;
    out.push([
      k * k * a[0] + 2 * k * t * c[0] + t * t * b[0],
      k * k * a[1] + 2 * k * t * c[1] + t * t * b[1],
    ]);
  }
  return out;
}

/** Side profile (u = length, v = height), counter-clockwise from the rear-bottom corner. */
const PROFILE: Pt[] = [
  ...quad([-6.1, 0.9], [-6.1, 0.9], [6.1, 0.9], 2), // underbody
  ...quad([6.1, 0.9], [6.7, 1.0], [6.7, 1.8], 3), // front bumper
  ...quad([6.7, 1.8], [6.7, 2.8], [6.0, 3.0], 3), // nose
  ...quad([6.0, 3.0], [4.6, 3.25], [3.3, 3.45], 3), // hood
  ...quad([3.3, 3.45], [2.5, 3.9], [1.7, 5.0], 4), // windshield
  ...quad([1.7, 5.0], [-0.3, 5.45], [-2.3, 5.05], 5), // roof
  ...quad([-2.3, 5.05], [-3.4, 4.5], [-4.4, 3.7], 4), // rear window
  ...quad([-4.4, 3.7], [-5.6, 3.55], [-6.2, 3.3], 3), // trunk
  ...quad([-6.2, 3.3], [-6.75, 2.9], [-6.7, 1.9], 3), // tail
  ...quad([-6.7, 1.9], [-6.65, 1.0], [-6.1, 0.9], 3), // rear bumper
];

const W = 2.5; // half width
const WHEEL_Z = 1.25;
const WHEEL_R = 1.3;
const WHEELS = [-3.9, 3.9];

export function UberCar({ dx = 0 }: { dx?: number }) {
  const uid = `car${useId().replace(/[^A-Za-z0-9]/g, '')}`;
  const at = (pts: P3[]) => poly(pts.map(([x, y, z]) => [x + dx, y, z] as P3));
  const body = extrude(
    PROFILE.map(([u, v]) => [u + dx, v] as Pt),
    -W,
    2 * W,
  );
  const shade = { top: art['mono-top'], right: art['mono-right'], dark: art['mono-right'] };

  // Footprint shadow: rounded rectangle under the car.
  const shadow: P3[] = [];
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * Math.PI * 2;
    shadow.push([
      dx + 7.2 * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.4,
      3.3 * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.4,
      0,
    ]);
  }

  return (
    <>
      <Defs>
        <LinearGradient id={`${uid}-side`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={art['mono-top']} />
          <Stop offset="1" stopColor={art['mono-left']} />
        </LinearGradient>
      </Defs>
      <Polygon points={poly(shadow)} fill={art.shadow} fillOpacity={0.16} />

      {/* far-side wheels peek out under the body */}
      {WHEELS.map((x) => (
        <Polygon
          key={`far${x}`}
          points={circle('y', [x + dx, -W + 0.3, WHEEL_Z], WHEEL_R)}
          fill={art['mono-dark']}
        />
      ))}

      {/* body */}
      <Polygon points={body.back} fill={art['mono-right']} />
      {body.sides.map((s, i) => (
        <Polygon
          key={i}
          points={s.points}
          fill={shade[s.light]}
          // Same-colour hairline closes anti-aliasing seams between curve facets.
          stroke={shade[s.light]}
          strokeWidth={0.45}
          strokeLinejoin="round"
        />
      ))}
      <Polygon points={body.front} fill={`url(#${uid}-side)`} />

      {/* windshield on the raked surface */}
      <Polygon
        points={at([
          [3.15, -W + 0.35, 3.55],
          [1.85, -W + 0.35, 4.85],
          [1.85, W - 0.35, 4.85],
          [3.15, W - 0.35, 3.55],
        ])}
        fill={art['mono-glass']}
      />
      {/* side glass with B-pillar and a reflection */}
      <Polygon
        points={at([
          [2.95, W, 3.7],
          [1.6, W, 4.75],
          [-0.05, W, 4.9],
          [-0.05, W, 3.7],
        ])}
        fill={art['mono-glass']}
      />
      <Polygon
        points={at([
          [-0.55, W, 3.7],
          [-0.55, W, 4.88],
          [-2.2, W, 4.8],
          [-3.75, W, 3.7],
        ])}
        fill={art['mono-glass']}
      />
      <Polygon
        points={at([
          [1.9, W, 3.7],
          [2.6, W, 3.7],
          [1.3, W, 4.8],
          [0.7, W, 4.82],
        ])}
        fill={art['mono-top']}
        fillOpacity={0.28}
      />
      {/* door line, handles, mirror */}
      <Polyline
        points={at([
          [-0.3, W, 1.3],
          [-0.3, W, 3.6],
        ])}
        stroke={art['mono-right']}
        strokeWidth={0.8}
      />
      <Polygon
        points={at([
          [0.3, W, 3.0],
          [1.0, W, 3.0],
          [1.0, W, 3.18],
          [0.3, W, 3.18],
        ])}
        fill={art['mono-right']}
      />
      <Polygon
        points={at([
          [-1.6, W, 3.0],
          [-0.9, W, 3.0],
          [-0.9, W, 3.18],
          [-1.6, W, 3.18],
        ])}
        fill={art['mono-right']}
      />
      <Polygon
        points={at([
          [2.7, W, 3.55],
          [3.2, W + 0.55, 3.6],
          [3.2, W + 0.55, 3.95],
          [2.75, W, 3.9],
        ])}
        fill={art['mono-glass']}
      />
      {/* RouteShare stripe */}
      <Polygon
        points={at([
          [-6.6, W, 2.05],
          [6.65, W, 2.05],
          [6.65, W, 2.4],
          [-6.6, W, 2.4],
        ])}
        fill={art.green}
      />
      {/* grille and headlights on the nose */}
      <Polygon
        points={at([
          [6.72, -0.9, 1.45],
          [6.72, 0.9, 1.45],
          [6.72, 0.9, 2.05],
          [6.72, -0.9, 2.05],
        ])}
        fill={art['mono-dark']}
      />
      <Polygon
        points={at([
          [6.55, -2.25, 2.35],
          [6.55, -1.1, 2.35],
          [6.55, -1.1, 2.8],
          [6.55, -2.25, 2.7],
        ])}
        fill={art.lime}
      />
      <Polygon
        points={at([
          [6.55, 1.1, 2.35],
          [6.55, 2.25, 2.35],
          [6.55, 2.25, 2.7],
          [6.55, 1.1, 2.8],
        ])}
        fill={art.lime}
      />
      <Polygon
        points={at([
          [-6.7, W - 0.6, 2.5],
          [-6.6, W, 2.5],
          [-6.6, W, 2.95],
          [-6.72, W - 0.6, 2.95],
        ])}
        fill={art.red}
      />

      {/* near-side wheels in dark arches */}
      {WHEELS.map((x) => (
        <React.Fragment key={x}>
          <Polygon
            points={circle('y', [x + dx, W + 0.01, WHEEL_Z], WHEEL_R + 0.35)}
            fill={art['mono-dark']}
            fillOpacity={0.85}
          />
          <Polygon points={circle('y', [x + dx, W + 0.05, WHEEL_Z], WHEEL_R)} fill={art.tire} />
          <Polygon
            points={circle('y', [x + dx, W + 0.08, WHEEL_Z], WHEEL_R * 0.58)}
            fill={art.steel}
          />
          <Polygon
            points={circle('y', [x + dx, W + 0.1, WHEEL_Z], WHEEL_R * 0.22)}
            fill={art['mono-right']}
          />
        </React.Fragment>
      ))}
    </>
  );
}
