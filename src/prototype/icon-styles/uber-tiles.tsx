/**
 * Uber-style exploration (dev-only): isometric 3/4 renders, mostly white/grey with one
 * RouteShare accent, meant to sit on light-grey service tiles. Original artwork built
 * from projected boxes, circles and extrusions — no Uber assets are used.
 */
import React from 'react';
import Svg, { Circle, G, Polygon, Polyline } from 'react-native-svg';
import { art } from '@/theme/tokens';
import { box, circle, extrude, poly, project, radial, type P3 } from './iso';

type Hue = 'mono' | 'green' | 'lime' | 'amber';
const faces = (h: Hue) =>
  h === 'mono'
    ? { top: art['mono-top'], left: art['mono-left'], right: art['mono-right'] }
    : { top: art[`${h}-hi`], left: art[h], right: art[`${h}-lo`] };

function Box({ at, size, hue, top }: { at: P3; size: P3; hue: Hue; top?: string }) {
  const f = faces(hue);
  const b = box(...at, ...size);
  return (
    <>
      <Polygon points={b.left} fill={f.left} />
      <Polygon points={b.right} fill={f.right} />
      <Polygon points={b.top} fill={top ?? f.top} />
    </>
  );
}

function Solid({
  outline,
  y,
  depth,
  front,
  side,
  top,
}: {
  outline: [number, number][];
  y: number;
  depth: number;
  front: string;
  side: string;
  /** Colour for upward-facing sides; defaults to `side`. */
  top?: string;
}) {
  const e = extrude(outline, y, depth);
  const shade = { top: top ?? side, right: side, dark: side };
  return (
    <>
      <Polygon points={e.back} fill={side} />
      {e.sides.map((s, i) => (
        <Polygon key={i} points={s.points} fill={shade[s.light]} />
      ))}
      <Polygon points={e.front} fill={front} />
    </>
  );
}

function Wheel({ x, y, z = 1.2, r = 1.3 }: { x: number; y: number; z?: number; r?: number }) {
  return (
    <>
      <Polygon points={circle('y', [x, y, z], r)} fill={art['mono-dark']} />
      <Polygon points={circle('y', [x, y + 0.02, z], r * 0.42)} fill={art['mono-right']} />
    </>
  );
}

/** Line drawn on an upright plane (y = const). */
function Stroke({
  pts,
  y,
  color,
  width = 2.4,
}: {
  pts: [number, number][];
  y: number;
  color: string;
  width?: number;
}) {
  return (
    <Polyline
      points={poly(pts.map(([u, v]) => [u, y, v] as P3))}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Sedan built from its side profile (length × height) extruded across its width. */
function Car({ dx = 0, dy = 0 }: { dx?: number; dy?: number }) {
  const at = (pts: P3[]) => poly(pts.map(([x, y, z]) => [x + dx, y + dy, z] as P3));
  const W = 2.6; // half width
  const profile: [number, number][] = [
    [-6, 1],
    [6, 1],
    [6.2, 2.6],
    [5.4, 3.3],
    [3, 3.6],
    [1.6, 5.5],
    [-2.6, 5.5],
    [-4.5, 3.7],
    [-6.1, 3.4],
  ].map(([u, v]) => [u + dx, v]);
  return (
    <>
      <Solid
        outline={profile}
        y={-W + dy}
        depth={2 * W}
        front={art['mono-left']}
        side={art['mono-right']}
        top={art['mono-top']}
      />
      {/* side windows (front face) */}
      <Polygon
        points={at([
          [-4.1, W, 3.8],
          [-2.4, W, 5.2],
          [-0.6, W, 5.2],
          [-0.6, W, 3.8],
        ])}
        fill={art['mono-glass']}
      />
      <Polygon
        points={at([
          [0, W, 3.8],
          [0, W, 5.2],
          [1.4, W, 5.2],
          [2.6, W, 3.8],
        ])}
        fill={art['mono-glass']}
      />
      {/* windshield on the sloped roof edge */}
      <Polygon
        points={at([
          [2.9, -W + 0.4, 3.7],
          [1.7, -W + 0.4, 5.3],
          [1.7, W - 0.4, 5.3],
          [2.9, W - 0.4, 3.7],
        ])}
        fill={art['mono-glass']}
      />
      {/* RouteShare stripe + lights */}
      <Polygon
        points={at([
          [-6, W, 1.9],
          [6.1, W, 1.9],
          [6.15, W, 2.4],
          [-6.05, W, 2.4],
        ])}
        fill={art.green}
      />
      <Polygon
        points={at([
          [6.15, 0.6, 2.2],
          [6.15, 2.2, 2.2],
          [6.15, 2.2, 2.8],
          [6.15, 0.6, 2.8],
        ])}
        fill={art.lime}
      />
      <Polygon
        points={at([
          [6.15, -2.2, 2.2],
          [6.15, -0.6, 2.2],
          [6.15, -0.6, 2.8],
          [6.15, -2.2, 2.8],
        ])}
        fill={art.lime}
      />
      <Wheel x={-3.6 + dx} y={W + 0.05 + dy} />
      <Wheel x={3.6 + dx} y={W + 0.05 + dy} />
    </>
  );
}

const SHAPES = {
  car: () => <Car />,

  publish: () => (
    <>
      <Car dx={-1} />
      <Polygon points={circle('y', [5.6, -0.4, 8], 2.6)} fill={art['lime-lo']} />
      <Polygon points={circle('y', [5.6, 0.2, 8], 2.6)} fill={art.lime} />
      <Polygon
        points={poly([
          [4.2, 0.25, 7.65],
          [7, 0.25, 7.65],
          [7, 0.25, 8.35],
          [4.2, 0.25, 8.35],
        ])}
        fill={art.ink}
      />
      <Polygon
        points={poly([
          [5.25, 0.25, 6.6],
          [5.95, 0.25, 6.6],
          [5.95, 0.25, 9.4],
          [5.25, 0.25, 9.4],
        ])}
        fill={art.ink}
      />
    </>
  ),

  bike: () => (
    <>
      <Box at={[-5.6, -1, 2]} size={[3.8, 2, 2.4]} hue="green" />
      <Box at={[-5, -0.7, 1.2]} size={[7.6, 1.4, 0.8]} hue="green" />
      <Box at={[-5.3, -0.8, 4.4]} size={[3.2, 1.6, 0.6]} hue="mono" top={art['mono-dark']} />
      <Box at={[2.2, -0.5, 1.2]} size={[1.1, 1, 6.2]} hue="green" />
      <Box at={[1.9, -2.2, 7.3]} size={[1, 4.4, 0.5]} hue="mono" top={art['mono-dark']} />
      <Polygon points={circle('x', [3.35, 0, 6.2], 0.5)} fill={art.lime} />
      <Wheel x={-4.2} y={0.75} />
      <Wheel x={3} y={0.75} />
    </>
  ),

  calendar: () => {
    const y = 0.8;
    const sq = (x: number, z: number) =>
      poly([
        [x, y, z],
        [x + 1.3, y, z],
        [x + 1.3, y, z + 1.1],
        [x, y, z + 1.1],
      ]);
    return (
      <>
        <Box at={[-4.5, -0.6, 0]} size={[8, 1.4, 8.6]} hue="mono" top={art.green} />
        <Polygon
          points={poly([
            [-4.5, y, 6.6],
            [3.5, y, 6.6],
            [3.5, y, 8.6],
            [-4.5, y, 8.6],
          ])}
          fill={art.green}
        />
        <Polygon
          points={poly([
            [3.5, -0.6, 6.6],
            [3.5, y, 6.6],
            [3.5, y, 8.6],
            [3.5, -0.6, 8.6],
          ])}
          fill={art['green-lo']}
        />
        <Box at={[-2.6, -0.2, 8.6]} size={[0.6, 0.6, 1.3]} hue="mono" top={art['mono-dark']} />
        <Box at={[1.4, -0.2, 8.6]} size={[0.6, 0.6, 1.3]} hue="mono" top={art['mono-dark']} />
        {[-3.6, -1.6, 0.4].flatMap((x) =>
          [4.4, 2.4].map((z) => (
            <Polygon
              key={`${x}${z}`}
              points={sq(x, z)}
              fill={x === -1.6 && z === 4.4 ? art.lime : art['mono-right']}
            />
          )),
        )}
        <Polygon points={circle('y', [3.4, 1.5, 2.8], 2.7)} fill={art['green-lo']} />
        <Polygon points={circle('y', [3.4, 2.1, 2.8], 2.7)} fill={art.green} />
        <Polygon points={circle('y', [3.4, 2.15, 2.8], 2.05)} fill={art['mono-top']} />
        <Polyline
          points={poly([
            [3.4, 2.2, 4.3],
            [3.4, 2.2, 2.8],
            [4.6, 2.2, 2.3],
          ])}
          fill="none"
          stroke={art.ink}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    );
  },

  repeat: () => {
    const band = (z: number, a0: number, a1: number) => {
      const pts: P3[] = [];
      for (let t = a0; t <= a1; t += 10)
        pts.push([6.4 * Math.cos((t * Math.PI) / 180), 6.4 * Math.sin((t * Math.PI) / 180), z]);
      for (let t = a1; t >= a0; t -= 10)
        pts.push([4.4 * Math.cos((t * Math.PI) / 180), 4.4 * Math.sin((t * Math.PI) / 180), z]);
      return poly(pts);
    };
    const head = (z: number, a: number) => {
      const r = (deg: number) => (deg * Math.PI) / 180;
      return poly([
        [3.4 * Math.cos(r(a)), 3.4 * Math.sin(r(a)), z],
        [7.4 * Math.cos(r(a)), 7.4 * Math.sin(r(a)), z],
        [5.4 * Math.cos(r(a + 32)), 5.4 * Math.sin(r(a + 32)), z],
      ]);
    };
    return (
      <>
        {[0, 1].map((k) => {
          const a0 = k * 180 + 20;
          const a1 = k * 180 + 140;
          return (
            <G key={k}>
              <Polygon points={band(0, a0, a1)} fill={art['green-lo']} />
              <Polygon points={head(0, a1)} fill={art['green-lo']} />
              <Polygon points={band(1, a0, a1)} fill={art.green} />
              <Polygon points={head(1, a1)} fill={art.green} />
            </G>
          );
        })}
        <Box at={[-1.2, -1.2, 0]} size={[2.4, 2.4, 2.2]} hue="lime" />
      </>
    );
  },

  wallet: () => (
    <>
      <Box at={[-5, -1.6, 0]} size={[9, 3.2, 6.6]} hue="green" />
      <Box at={[-3.6, -0.9, 6.6]} size={[6, 1, 2.6]} hue="lime" />
      <Polygon
        points={poly([
          [0.6, 1.6, 2.4],
          [4, 1.6, 2.4],
          [4, 1.6, 4.7],
          [0.6, 1.6, 4.7],
        ])}
        fill={art['green-lo']}
      />
      <Polygon points={circle('y', [1.7, 1.65, 3.55], 0.5)} fill={art.lime} />
    </>
  ),

  history: () => {
    const ring = radial(0, 5.6, [5], 32);
    const ticks = radial(0, 5.6, [3.7], 4);
    return (
      <>
        <Solid outline={ring} y={-0.9} depth={1.8} front={art['mono-top']} side={art.green} />
        {ticks.map(([u, v], i) => (
          <Polygon key={i} points={circle('y', [u, 0.95, v], 0.35)} fill={art['mono-right']} />
        ))}
        <Stroke
          pts={[
            [0, 8.6],
            [0, 5.6],
            [2.2, 4.4],
          ]}
          y={0.95}
          color={art.ink}
          width={2.6}
        />
        <Polygon points={circle('y', [0, 0.95, 5.6], 0.5)} fill={art.green} />
      </>
    );
  },

  shield: () => (
    <>
      <Solid
        outline={[
          [0, 10.6],
          [4.6, 9.1],
          [4.6, 5.6],
          [3.7, 2.9],
          [0, 0.4],
          [-3.7, 2.9],
          [-4.6, 5.6],
          [-4.6, 9.1],
        ]}
        y={-0.9}
        depth={1.8}
        front={art.green}
        side={art['green-lo']}
      />
      <Stroke
        pts={[
          [-1.9, 5.8],
          [-0.4, 4.3],
          [2.3, 7.2],
        ]}
        y={0.95}
        color={art.lime}
        width={3.6}
      />
    </>
  ),

  bell: () => (
    <>
      <Solid
        outline={[
          [0, 10],
          [1.8, 9.6],
          [3, 8.4],
          [3.4, 6.6],
          [3.4, 4.2],
          [4.6, 2.7],
          [4.6, 2],
          [-4.6, 2],
          [-4.6, 2.7],
          [-3.4, 4.2],
          [-3.4, 6.6],
          [-3, 8.4],
          [-1.8, 9.6],
        ]}
        y={-0.9}
        depth={1.8}
        front={art.lime}
        side={art['lime-lo']}
      />
      <Polygon points={circle('y', [0, 0.95, 1.2], 1.15)} fill={art.green} />
      <Circle
        cx={project([3.6, 0, 10.2])[0]}
        cy={project([3.6, 0, 10.2])[1]}
        r={4}
        fill={art.red}
      />
    </>
  ),

  pin: () => {
    const outline: [number, number][] = [];
    for (let t = -35; t <= 215; t += 10)
      outline.push([3.8 * Math.cos((t * Math.PI) / 180), 7 + 3.8 * Math.sin((t * Math.PI) / 180)]);
    outline.push([0, 0.6]);
    return (
      <>
        <Polygon points={circle('z', [0, 0, 0], 2.2)} fill={art['lime-lo']} />
        <Solid
          outline={outline.reverse()}
          y={-0.8}
          depth={1.6}
          front={art.green}
          side={art['green-lo']}
        />
        <Polygon points={circle('y', [0, 0.85, 7], 1.5)} fill={art['mono-top']} />
      </>
    );
  },

  star: () => (
    <Solid
      outline={radial(0, 5.4, [5.2, 2.2], 5)}
      y={-0.9}
      depth={1.8}
      front={art.amber}
      side={art['amber-lo']}
    />
  ),

  chat: () => (
    <>
      <G>
        <Solid
          outline={[
            [-1, 11],
            [5.5, 11],
            [5.5, 6],
            [4.2, 6],
            [4.6, 4.6],
            [2.6, 6],
            [-1, 6],
          ]}
          y={-2.4}
          depth={1.4}
          front={art.lime}
          side={art['lime-lo']}
        />
      </G>
      <Solid
        outline={[
          [-5, 8.6],
          [2.4, 8.6],
          [2.4, 3.4],
          [-2.2, 3.4],
          [-4, 1.6],
          [-3.8, 3.4],
          [-5, 3.4],
        ]}
        y={-0.6}
        depth={1.6}
        front={art.green}
        side={art['green-lo']}
      />
      {[-3, -1.3, 0.4].map((u) => (
        <Polygon key={u} points={circle('y', [u, 1.05, 6], 0.5)} fill={art['mono-top']} />
      ))}
    </>
  ),
} as const;

export type UberTileName = keyof typeof SHAPES;
export const UBER_TILE_NAMES = Object.keys(SHAPES) as UberTileName[];

export function UberTileIcon({ name, size = 56 }: { name: UberTileName; size?: number }) {
  const Shape = SHAPES[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Polygon points={circle('z', [0, 0, 0], 6.4)} fill={art.shadow} fillOpacity={0.08} />
      <Shape />
    </Svg>
  );
}
