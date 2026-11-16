/**
 * White sedan for RouteShare's Uber-style 3D service tiles, drawn in the shared 3/4 projection.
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

// Near-side door hinges & swing angles when shown open.
const DOOR_HINGE_X = 2.55;
const DOOR_REAR_X = -0.3;
const REAR_HINGE_X = -0.38;
const REAR_BACK_X = -3.35;
const DOOR_ANGLE = (54 * Math.PI) / 180;
const REAR_DOOR_ANGLE = (48 * Math.PI) / 180;

/** Rotate a point on the near-side plane (y = W) outward around a door hinge. */
function swingAt(hingeX: number, angle: number, x: number, z: number, offset = 0): P3 {
  const d = x - hingeX;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [hingeX + d * cos + offset * sin, W - d * sin + offset * cos, z];
}

const swingDoor = (x: number, z: number, offset = 0) =>
  swingAt(DOOR_HINGE_X, DOOR_ANGLE, x, z, offset);

const swingRearDoor = (x: number, z: number, offset = 0) =>
  swingAt(REAR_HINGE_X, REAR_DOOR_ANGLE, x, z, offset);

export function UberCar({ dx = 0, openDoor = false }: { dx?: number; openDoor?: boolean }) {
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
      {!openDoor && (
        <>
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
        </>
      )}
      {/* door line, handles, mirror */}
      <Polyline
        points={at([
          [-0.3, W, 1.3],
          [-0.3, W, 3.6],
        ])}
        stroke={art['mono-right']}
        strokeWidth={0.8}
      />
      {!openDoor && (
        <>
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
        </>
      )}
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
      {openDoor ? (
        <>
          <Polygon
            points={at([
              [-6.6, W, 2.05],
              [REAR_BACK_X, W, 2.05],
              [REAR_BACK_X, W, 2.4],
              [-6.6, W, 2.4],
            ])}
            fill={art.green}
          />
          <Polygon
            points={at([
              [DOOR_HINGE_X, W, 2.05],
              [6.65, W, 2.05],
              [6.65, W, 2.4],
              [DOOR_HINGE_X, W, 2.4],
            ])}
            fill={art.green}
          />
        </>
      ) : (
        <Polygon
          points={at([
            [-6.6, W, 2.05],
            [6.65, W, 2.05],
            [6.65, W, 2.4],
            [-6.6, W, 2.4],
          ])}
          fill={art.green}
        />
      )}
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

      {openDoor && (
        <>
          {/* Rear empty cabin cutout */}
          <Polygon
            points={at([
              [-2.5, W + 0.04, 1.35],
              [REAR_HINGE_X, W + 0.04, 1.35],
              [REAR_HINGE_X, W + 0.04, 4.86],
              [-2.2, W + 0.04, 4.78],
              [REAR_BACK_X, W + 0.04, 3.68],
              [REAR_BACK_X, W + 0.04, 2.4],
            ])}
            fill={art['mono-dark']}
          />
          {/* Empty rear bench seat */}
          <Polygon
            points={at([
              [-2.5, W + 0.06, 1.85],
              [-1.15, W + 0.06, 1.85],
              [-1.15, W + 0.06, 2.25],
              [-2.5, W + 0.06, 2.25],
            ])}
            fill={art['mono-right']}
          />
          <Polygon
            points={at([
              [-2.6, W + 0.06, 2.25],
              [-2.18, W + 0.06, 2.25],
              [-2.35, W + 0.06, 3.8],
              [-2.7, W + 0.06, 3.8],
            ])}
            fill={art['mono-left']}
          />
          <Polygon
            points={at([
              [-2.62, W + 0.06, 3.88],
              [-2.32, W + 0.06, 3.88],
              [-2.34, W + 0.06, 4.32],
              [-2.65, W + 0.06, 4.32],
            ])}
            fill={art['mono-right']}
          />

          {/* Swung-open rear door thickness (trailing edge) */}
          <Polygon
            points={at([
              swingRearDoor(REAR_BACK_X, 2.4, 0),
              swingRearDoor(REAR_BACK_X, 2.4, -0.22),
              swingRearDoor(REAR_BACK_X, 3.7, -0.22),
              swingRearDoor(REAR_BACK_X, 3.7, 0),
            ])}
            fill={art['mono-right']}
          />
          {/* Swung-open rear door upper window frame */}
          <Polygon
            points={at([
              swingRearDoor(REAR_BACK_X, 3.62),
              swingRearDoor(REAR_HINGE_X, 3.62),
              swingRearDoor(REAR_HINGE_X, 4.86),
              swingRearDoor(-2.2, 4.78),
            ])}
            fill={art['mono-top']}
            stroke={art['mono-right']}
            strokeWidth={0.5}
            strokeLinejoin="round"
          />
          <Polygon
            points={at([
              swingRearDoor(REAR_BACK_X + 0.26, 3.74),
              swingRearDoor(REAR_HINGE_X - 0.16, 3.74),
              swingRearDoor(REAR_HINGE_X - 0.16, 4.68),
              swingRearDoor(-2.15, 4.62),
            ])}
            fill={art['mono-glass']}
          />
          {/* Swung-open rear door lower body */}
          <Polygon
            points={at([
              swingRearDoor(-2.5, 1.35),
              swingRearDoor(REAR_HINGE_X, 1.35),
              swingRearDoor(REAR_HINGE_X, 3.65),
              swingRearDoor(REAR_BACK_X, 3.65),
              swingRearDoor(REAR_BACK_X, 2.4),
            ])}
            fill={art['mono-top']}
            stroke={art['mono-right']}
            strokeWidth={0.5}
            strokeLinejoin="round"
          />
          {/* RouteShare stripe on open rear door */}
          <Polygon
            points={at([
              swingRearDoor(-3.07, 2.05, 0.02),
              swingRearDoor(REAR_HINGE_X, 2.05, 0.02),
              swingRearDoor(REAR_HINGE_X, 2.4, 0.02),
              swingRearDoor(REAR_BACK_X, 2.4, 0.02),
            ])}
            fill={art.green}
          />
          {/* Door handle on open rear door */}
          <Polygon
            points={at([
              swingRearDoor(-1.6, 3.0, 0.02),
              swingRearDoor(-0.9, 3.0, 0.02),
              swingRearDoor(-0.9, 3.18, 0.02),
              swingRearDoor(-1.6, 3.18, 0.02),
            ])}
            fill={art['mono-right']}
          />

          {/* Front empty cabin cutout */}
          <Polygon
            points={at([
              [DOOR_REAR_X, W + 0.04, 1.35],
              [DOOR_HINGE_X, W + 0.04, 1.35],
              [DOOR_HINGE_X, W + 0.04, 3.65],
              [1.6, W + 0.04, 4.78],
              [DOOR_REAR_X, W + 0.04, 4.88],
            ])}
            fill={art['mono-dark']}
          />
          {/* Empty front seat (cushion, backrest, headrest) */}
          <Polygon
            points={at([
              [-0.1, W + 0.06, 1.85],
              [1.15, W + 0.06, 1.85],
              [1.15, W + 0.06, 2.25],
              [-0.1, W + 0.06, 2.25],
            ])}
            fill={art['mono-right']}
          />
          <Polygon
            points={at([
              [-0.1, W + 0.06, 2.25],
              [0.32, W + 0.06, 2.25],
              [0.12, W + 0.06, 3.8],
              [-0.22, W + 0.06, 3.8],
            ])}
            fill={art['mono-left']}
          />
          <Polygon
            points={at([
              [-0.15, W + 0.06, 3.88],
              [0.16, W + 0.06, 3.88],
              [0.14, W + 0.06, 4.35],
              [-0.18, W + 0.06, 4.35],
            ])}
            fill={art['mono-right']}
          />
          {/* Steering wheel */}
          <Polyline
            points={at([
              [1.65, W + 0.06, 2.75],
              [1.95, W + 0.06, 3.35],
            ])}
            stroke={art.steel}
            strokeWidth={1.6}
          />

          {/* Swung-open door thickness (trailing edge) */}
          <Polygon
            points={at([
              swingDoor(DOOR_REAR_X, 1.35, 0),
              swingDoor(DOOR_REAR_X, 1.35, -0.22),
              swingDoor(DOOR_REAR_X, 4.85, -0.22),
              swingDoor(DOOR_REAR_X, 4.85, 0),
            ])}
            fill={art['mono-right']}
          />
          {/* Swung-open door upper window frame */}
          <Polygon
            points={at([
              swingDoor(DOOR_REAR_X, 3.62),
              swingDoor(DOOR_HINGE_X, 3.62),
              swingDoor(1.6, 4.78),
              swingDoor(DOOR_REAR_X, 4.85),
            ])}
            fill={art['mono-top']}
            stroke={art['mono-right']}
            strokeWidth={0.5}
            strokeLinejoin="round"
          />
          <Polygon
            points={at([
              swingDoor(DOOR_REAR_X + 0.22, 3.74),
              swingDoor(DOOR_HINGE_X - 0.15, 3.74),
              swingDoor(1.55, 4.62),
              swingDoor(DOOR_REAR_X + 0.22, 4.68),
            ])}
            fill={art['mono-glass']}
          />
          {/* Swung-open door lower body */}
          <Polygon
            points={at([
              swingDoor(DOOR_REAR_X, 1.35),
              swingDoor(DOOR_HINGE_X, 1.35),
              swingDoor(DOOR_HINGE_X, 3.65),
              swingDoor(DOOR_REAR_X, 3.65),
            ])}
            fill={art['mono-top']}
            stroke={art['mono-right']}
            strokeWidth={0.5}
            strokeLinejoin="round"
          />
          {/* RouteShare stripe on open door */}
          <Polygon
            points={at([
              swingDoor(DOOR_REAR_X, 2.05, 0.02),
              swingDoor(DOOR_HINGE_X, 2.05, 0.02),
              swingDoor(DOOR_HINGE_X, 2.4, 0.02),
              swingDoor(DOOR_REAR_X, 2.4, 0.02),
            ])}
            fill={art.green}
          />
          {/* Door handle on open door */}
          <Polygon
            points={at([
              swingDoor(0.25, 3.0, 0.02),
              swingDoor(0.95, 3.0, 0.02),
              swingDoor(0.95, 3.18, 0.02),
              swingDoor(0.25, 3.18, 0.02),
            ])}
            fill={art['mono-right']}
          />
        </>
      )}
    </>
  );
}

/** Open-top profile: same nose and tail as the sedan, cut at the belt line with a short windshield. */
const OPEN_PROFILE: Pt[] = [
  ...quad([-6.1, 0.9], [-6.1, 0.9], [6.1, 0.9], 2), // underbody
  ...quad([6.1, 0.9], [6.7, 1.0], [6.7, 1.8], 3), // front bumper
  ...quad([6.7, 1.8], [6.7, 2.8], [6.0, 3.0], 3), // nose
  ...quad([6.0, 3.0], [4.6, 3.25], [3.3, 3.45], 3), // hood
  ...quad([3.3, 3.45], [-1.5, 3.55], [-6.2, 3.35], 3), // belt line (no roof)
  ...quad([-6.2, 3.35], [-6.75, 2.9], [-6.7, 1.9], 3), // tail
  ...quad([-6.7, 1.9], [-6.65, 1.0], [-6.1, 0.9], 3), // rear bumper
];

const BELT_Z = 3.5;

type RiderSpec = { x: number; y: number; shirt: string; wave?: 1 | -1 };

/** A seated rider facing the viewer: torso, head, hair and an optional waving arm. */
function Rider({ x, y, shirt, wave, dx }: RiderSpec & { dx: number }) {
  const torso: P3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = (i / 14) * Math.PI;
    torso.push([x + dx + 0.95 * Math.cos(t), y, BELT_Z - 0.4 + 1.55 * Math.sin(t)]);
  }
  const headZ = BELT_Z + 1.85;
  const shoulder: P3 = [x + dx + (wave ?? 1) * 0.75, y + 0.05, BELT_Z + 0.75];
  const hand: P3 = [x + dx + (wave ?? 1) * 1.35, y + 0.15, headZ + 1.15];
  return (
    <>
      {wave && (
        <>
          <Polyline
            points={poly([shoulder, hand])}
            stroke={shirt}
            strokeWidth={2.2}
            strokeLinecap="round"
            fill="none"
          />
          <Polygon points={circle('y', [hand[0], hand[1], hand[2] + 0.1], 0.42)} fill={art.skin} />
        </>
      )}
      <Polygon points={poly(torso)} fill={shirt} />
      <Polygon points={circle('y', [x + dx, y, headZ + 0.12], 0.78)} fill={art.hair} />
      <Polygon points={circle('y', [x + dx, y + 0.02, headZ - 0.08], 0.68)} fill={art.skin} />
    </>
  );
}

/**
 * White open-top RouteShare car carrying a waving group — the "Đi chung" tile. Riders sit
 * above the belt line so they stay readable at tile size (people behind side glass are not).
 */
export function UberConvertible({ dx = 0 }: { dx?: number }) {
  const uid = `cab${useId().replace(/[^A-Za-z0-9]/g, '')}`;
  const at = (pts: P3[]) => poly(pts.map(([x, y, z]) => [x + dx, y, z] as P3));
  const body = extrude(
    OPEN_PROFILE.map(([u, v]) => [u + dx, v] as Pt),
    -W,
    2 * W,
  );
  const shade = { top: art['mono-top'], right: art['mono-right'], dark: art['mono-right'] };
  const shadow: P3[] = [];
  for (let i = 0; i < 24; i++) {
    const t = (i / 24) * Math.PI * 2;
    shadow.push([
      dx + 7.2 * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.4,
      3.3 * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.4,
      0,
    ]);
  }
  // Two rows; far riders first so nearer ones overlap them.
  const riders: RiderSpec[] = [
    { x: -2.6, y: -1.05, shirt: art.blue },
    { x: 0.9, y: -1.05, shirt: art.green },
    { x: -2.6, y: 1.05, shirt: art.red, wave: -1 },
    { x: 0.9, y: 1.05, shirt: art.amber, wave: 1 },
  ];

  return (
    <>
      <Defs>
        <LinearGradient id={`${uid}-side`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={art['mono-top']} />
          <Stop offset="1" stopColor={art['mono-left']} />
        </LinearGradient>
      </Defs>
      <Polygon points={poly(shadow)} fill={art.shadow} fillOpacity={0.16} />
      {WHEELS.map((x) => (
        <Polygon
          key={`far${x}`}
          points={circle('y', [x + dx, -W + 0.3, WHEEL_Z], WHEEL_R)}
          fill={art['mono-dark']}
        />
      ))}

      <Polygon points={body.back} fill={art['mono-right']} />
      {body.sides.map((side, i) => (
        <Polygon
          key={i}
          points={side.points}
          fill={shade[side.light]}
          stroke={shade[side.light]}
          strokeWidth={0.45}
          strokeLinejoin="round"
        />
      ))}
      {/* open cabin */}
      <Polygon
        points={at([
          [2.9, -W + 0.35, BELT_Z + 0.02],
          [-5.3, -W + 0.35, BELT_Z + 0.02],
          [-5.3, W - 0.35, BELT_Z + 0.02],
          [2.9, W - 0.35, BELT_Z + 0.02],
        ])}
        fill={art['mono-right']}
      />
      {/* windshield frame */}
      <Polygon
        points={at([
          [3.2, -W + 0.3, 3.5],
          [2.55, -W + 0.3, 4.6],
          [2.55, W - 0.3, 4.6],
          [3.2, W - 0.3, 3.5],
        ])}
        fill={art['mono-glass']}
        fillOpacity={0.55}
      />

      {riders.map((r) => (
        <Rider key={`${r.x}:${r.y}`} {...r} dx={dx} />
      ))}

      {/* near side drawn last so it hides the riders' laps */}
      <Polygon points={body.front} fill={`url(#${uid}-side)`} />
      <Polygon
        points={at([
          [-6.6, W, 2.05],
          [6.65, W, 2.05],
          [6.65, W, 2.4],
          [-6.6, W, 2.4],
        ])}
        fill={art.green}
      />
      <Polyline
        points={at([
          [-0.3, W, 1.3],
          [-0.3, W, 3.4],
        ])}
        stroke={art['mono-right']}
        strokeWidth={0.8}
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
