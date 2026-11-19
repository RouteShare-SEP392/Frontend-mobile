/**
 * Uber-style isometric 3/4 renders for RouteShare service tiles & empty states.
 * Mostly white/grey with RouteShare Moss/Lime accents, designed to sit on light-grey tiles.
 * Original artwork built from projected boxes, circles and extrusions — no external assets used.
 */
import React from 'react';
import Svg, { Circle, G, Polygon as SvgPolygon, Polyline } from 'react-native-svg';
import { art, semantic } from '@/theme/tokens';
import { box, circle, extrude, poly, project, radial, type P3 } from './iso';
import { UberCar, UberConvertible, UberMpv } from './uber-car';

/**
 * Solid faces with softened corners: a same-colour round-joined outline rounds every corner
 * and fills hairline gaps, so the 3D tiles read rounder and fuller at small sizes.
 * Translucent faces (the floor shadow) are left unstroked.
 */
function Polygon(props: React.ComponentProps<typeof SvgPolygon>) {
  const solid = props.fillOpacity === undefined && typeof props.fill === 'string';
  return solid ? (
    <SvgPolygon stroke={props.fill as string} strokeWidth={1.1} strokeLinejoin="round" {...props} />
  ) : (
    <SvgPolygon {...props} />
  );
}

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

const Car = UberCar;

const SHAPES = {
  car: () => <Car />,
  carpool: () => <UberConvertible />,
  /** 7-seat MPV; `car` is the 4-5 seat sedan. */
  car7: () => <UberMpv />,

  'car-empty': () => <Car openDoor />,

  publish: () => {
    const ring = (y: number) => circle('y', [0, y, 4.2], 3.65);
    return (
      <>
        {/* Vành vô lăng 2 lớp khép kín */}
        <SvgPolygon
          points={ring(-0.55)}
          fill="none"
          stroke={art['green-lo']}
          strokeWidth={6.8}
          strokeLinejoin="round"
        />
        <SvgPolygon
          points={ring(0.35)}
          fill="none"
          stroke={art.green}
          strokeWidth={6.8}
          strokeLinejoin="round"
        />

        {/* 3 nhánh trái – phải – dưới nổi lên trên vành, đầu bo tròn */}
        <Stroke
          pts={[
            [-3.25, 4.15],
            [3.25, 4.15],
          ]}
          y={0.38}
          color={art['mono-dark']}
          width={3.4}
        />
        <Stroke
          pts={[
            [0, 4.15],
            [0, 0.95],
          ]}
          y={0.38}
          color={art['mono-dark']}
          width={3.4}
        />
        <Stroke
          pts={[
            [-3.25, 4.15],
            [3.25, 4.15],
          ]}
          y={0.48}
          color={art['mono-glass']}
          width={2.6}
        />
        <Stroke
          pts={[
            [0, 4.15],
            [0, 0.95],
          ]}
          y={0.48}
          color={art['mono-glass']}
          width={2.6}
        />

        {/* Tâm vô lăng tròn trịa nổi khối nhẹ với điểm nhấn màu lime */}
        <Polygon points={circle('y', [0, 0.25, 4.15], 1.72)} fill={art['mono-right']} />
        <Polygon points={circle('y', [0, 0.7, 4.15], 1.65)} fill={art['mono-left']} />
        <Polygon points={circle('y', [0, 0.77, 4.15], 0.88)} fill={art['lime-lo']} />
        <Polygon points={circle('y', [0, 0.95, 4.15], 0.8)} fill={art.lime} />
      </>
    );
  },

  // Side-on step-through scooter: bulbous rear cowl, footboard, tall leg shield,
  // front mudguard, dark seat and a handlebar head with headlight.
  bike: () => (
    <>
      {/* Far handlebar grip sits behind everything. */}
      <Box at={[2.9, -2.2, 8.5]} size={[0.5, 1.6, 0.4]} hue="mono" top={art['mono-dark']} />
      <Wheel x={-4} y={-0.4} z={1.45} r={1.5} />
      <Wheel x={4.5} y={-0.4} z={1.45} r={1.5} />
      <Wheel x={-4} y={0.4} z={1.45} r={1.5} />
      <Wheel x={4.5} y={0.4} z={1.45} r={1.5} />
      {/* Steering column + headset */}
      <Solid
        outline={[
          [3, 6.4],
          [3.7, 6.4],
          [3.6, 8.1],
          [3, 8.1],
        ]}
        y={-0.35}
        depth={0.7}
        front={art.green}
        side={art['green-lo']}
      />
      {/* Body: rear cowl → footboard → leg shield */}
      <Solid
        outline={[
          [-6.3, 3.1],
          [-6.4, 3.9],
          [-5.8, 4.7],
          [-4.2, 5.05],
          [-1.6, 4.95],
          [-1, 4.3],
          [-1.1, 2.7],
          [2, 2.7],
          [2.5, 3.6],
          [2.8, 6],
          [3, 6.8],
          [3.9, 6.8],
          [4, 5.4],
          [4.1, 3.6],
          [3.6, 2.4],
          [3, 1.9],
          [-1.6, 1.9],
          [-2.6, 2.3],
          [-5.6, 2.5],
        ]}
        y={-0.8}
        depth={1.6}
        front={art.green}
        side={art['green-lo']}
        top={art['green-hi']}
      />
      {/* Lime RouteShare stripe along the cowl */}
      <Stroke
        pts={[
          [-5.6, 3.7],
          [-1.8, 3.9],
        ]}
        y={0.82}
        color={art.lime}
        width={1.6}
      />
      {/* Front mudguard over the front wheel */}
      <Solid
        outline={[
          [3.3, 2.5],
          [3.8, 3.2],
          [4.6, 3.4],
          [5.5, 3.1],
          [6.1, 2.2],
          [5.6, 2],
          [4.6, 2.75],
          [3.7, 2.4],
        ]}
        y={-0.55}
        depth={1.1}
        front={art.green}
        side={art['green-lo']}
        top={art['green-hi']}
      />
      {/* Seat */}
      <Solid
        outline={[
          [-5.3, 4.95],
          [-1.5, 4.9],
          [-1.2, 5.5],
          [-1.8, 5.95],
          [-4.8, 5.95],
          [-5.5, 5.5],
        ]}
        y={-0.7}
        depth={1.4}
        front={art['mono-dark']}
        side={art.ink}
      />
      {/* Handlebar head with headlight */}
      <Solid
        outline={[
          [2.5, 7.9],
          [4.2, 7.8],
          [4.5, 8.5],
          [4.2, 9],
          [2.6, 9],
        ]}
        y={-0.6}
        depth={1.2}
        front={art.green}
        side={art['green-lo']}
        top={art['green-hi']}
      />
      <Polygon points={circle('x', [4.5, 0, 8.4], 0.42)} fill={art['mono-top']} />
      <Polygon points={circle('x', [4.52, 0, 8.4], 0.24)} fill={art.lime} />
      {/* Near handlebar grip */}
      <Box at={[2.9, 0.6, 8.5]} size={[0.5, 1.6, 0.4]} hue="mono" top={art['mono-dark']} />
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

  phone: () => (
    <Solid
      outline={[
        [-3.8, 9.4],
        [-1.5, 9.4],
        [-1.0, 7.2],
        [-2.1, 6.6],
        [-0.3, 4.6],
        [1.7, 3.6],
        [2.3, 4.6],
        [4.5, 3.5],
        [4.5, 1.5],
        [1.8, 1.2],
        [-1.0, 2.3],
        [-3.1, 4.5],
        [-4.2, 7.1],
      ]}
      y={-0.8}
      depth={1.6}
      front={semantic.danger}
      side={semantic['danger-strong']}
    />
  ),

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

/**
 * Square crop of each artwork inside the 64×64 drawing grid, so the art fills the box it is
 * placed in instead of floating in empty space (no ground shadows). Optically sized: a square
 * box sized so the art covers ~72% of it, which lets wide cars span the full width while square
 * or tall art (wheel, calendar, wallet) is trimmed to the same visual weight.
 * Re-measure the art bounds (+1.5 margin) when a shape changes; the art must stay inside.
 */
export const TILE_VIEWBOX: Record<UberTileName, string> = {
  car: '8.5 8.9 47.1 47.1',
  carpool: '6.8 4.8 50.5 50.5',
  car7: '6.7 4.8 50.8 50.8',
  'car-empty': '8.5 8.9 47.1 47.1',
  publish: '12.9 8.6 38.5 38.5',
  bike: '8.3 5.4 46.1 46.1',
  calendar: '10.9 5.1 44.0 44.0',
  repeat: '6.2 13.7 51.6 51.6',
  wallet: '8.5 5.4 43.9 43.9',
  history: '10.4 2.2 43.2 43.2',
  phone: '12.8 4.7 39.2 39.2',
  shield: '11.1 3.1 41.7 41.7',
  bell: '10.9 3.8 42.0 42.0',
  pin: '11.6 4.9 40.8 40.8',
  star: '10.7 2.3 42.7 42.7',
  chat: '11.8 -2.9 44.0 44.0',
};

export function UberTileIcon({
  name,
  size = 56,
}: {
  name: UberTileName;
  size?: number;
  /** Kept for existing call sites: every tile is now cropped to its art with no shadow. */
  fit?: boolean;
}) {
  const Shape = SHAPES[name];
  return (
    <Svg width={size} height={size} viewBox={TILE_VIEWBOX[name]}>
      <Shape />
    </Svg>
  );
}
