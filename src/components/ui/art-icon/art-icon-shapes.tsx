/**
 * Shapes for <ArtIcon>, drawn on a 64×64 grid. Each object is built the same way:
 *  1. extrusion — the silhouette shifted (+1.5, +3) in the hue's "-lo" shade (gives depth);
 *  2. body      — the silhouette filled with the hue gradient (lit top-left);
 *  3. details   — windows, faces, glyphs;
 *  4. gloss     — a soft white stroke along the upper-left edge.
 */
import React, { type ReactElement } from 'react';
import { Circle, G, Path, Rect } from 'react-native-svg';
import { art } from '@/theme/tokens';

export type ArtHue = 'green' | 'lime' | 'amber' | 'blue' | 'red' | 'paper' | 'glass';
type ShapeProps = { fill: (hue: ArtHue) => string };
type Shape = (props: ShapeProps) => ReactElement;

const DEPTH = 'translate(1.5 3)';
const gloss = {
  stroke: art['paper-hi'],
  strokeOpacity: 0.55,
  strokeLinecap: 'round' as const,
  fill: 'none',
};

/** Extruded silhouette + gradient body for a single path. */
function Solid({
  d,
  hue,
  fill,
}: {
  d: string;
  hue: Exclude<ArtHue, 'glass'>;
  fill: ShapeProps['fill'];
}) {
  return (
    <>
      <Path d={d} fill={art[`${hue}-lo`]} transform={DEPTH} />
      <Path d={d} fill={fill(hue)} />
    </>
  );
}

function Wheel({ cx, cy, r = 6.5 }: { cx: number; cy: number; r?: number }) {
  return (
    <>
      <Circle cx={cx} cy={cy} r={r} fill={art.tire} />
      <Circle cx={cx} cy={cy} r={r * 0.45} fill={art.steel} />
    </>
  );
}

const CAR_BODY =
  'M8 38c0-4 3-7 7-7.5l5-8.5c1.2-2 3.3-3 5.6-3h12.8c2.3 0 4.4 1 5.6 3l5 8.5c4 .5 7 3.5 7 7.5v4c0 2-1.6 3.5-3.5 3.5h-41C9.6 45.5 8 44 8 42z';

function CarBase({ fill }: ShapeProps) {
  return (
    <>
      <Solid d={CAR_BODY} hue="green" fill={fill} />
      <Path d="M22.5 30.5l3.6-6.2c.6-1 1.7-1.6 2.9-1.6H31v7.8z" fill={fill('glass')} />
      <Path d="M34 22.7h3.8c1.2 0 2.3.6 2.9 1.6l3.6 6.2H34z" fill={fill('glass')} />
      <Path d="M32.5 31v13" stroke={art['green-lo']} strokeOpacity={0.45} strokeWidth={1} />
      <Rect x={50.5} y={35} width={5} height={3.2} rx={1.6} fill={fill('lime')} />
      <Rect x={8.6} y={35.4} width={3} height={2.8} rx={1.3} fill={fill('red')} />
      <Path d="M12.5 35.2c1-1.5 2.6-2.3 4.6-2.5h29" strokeWidth={2} {...gloss} />
      <Path d="M27 21.2h10" strokeWidth={1.4} {...gloss} />
      <Wheel cx={20} cy={45.5} />
      <Wheel cx={44} cy={45.5} />
    </>
  );
}

/** Round badge with its own extrusion, used for "+", clock, alert overlays. */
function Badge({
  cx,
  cy,
  r,
  hue,
  fill,
  children,
}: {
  cx: number;
  cy: number;
  r: number;
  hue: 'lime' | 'amber' | 'red' | 'blue';
  fill: ShapeProps['fill'];
  children?: React.ReactNode;
}) {
  return (
    <>
      <Circle cx={cx + 0.8} cy={cy + 2.2} r={r} fill={art[`${hue}-lo`]} />
      <Circle cx={cx} cy={cy} r={r} fill={fill(hue)} stroke={art['paper-hi']} strokeWidth={1.6} />
      {children}
    </>
  );
}

const shapes = {
  car: CarBase,

  publish: ({ fill }) => (
    <>
      <G transform="translate(0 4)">
        <CarBase fill={fill} />
      </G>
      <Badge cx={48} cy={15} r={9} hue="lime" fill={fill}>
        <Path d="M48 10.5v9M43.5 15h9" stroke={art.ink} strokeWidth={3} strokeLinecap="round" />
      </Badge>
    </>
  ),

  bike: ({ fill }) => (
    <>
      {/* Vespa-style scooter facing right: rounded rear cowl, footboard, tall leg shield,
          round headlight, mirrors, dark seat and small wheels. */}
      <Wheel cx={18.5} cy={47} r={7.2} />
      <Wheel cx={47.5} cy={47} r={7.2} />
      {/* rear cowl */}
      <Solid
        d="M8.5 41.8c0-7.6 6-13.3 13.6-13.3h8.6c2.5 0 4.3 2.2 3.9 4.7l-1.2 7.7c-.4 2.4-2.4 4.1-4.8 4.1H11.3c-1.5 0-2.8-1.4-2.8-3.2z"
        hue="green"
        fill={fill}
      />
      {/* footboard */}
      <Path
        d="M26.5 40.6h15.2c1.5 0 2.6 1.2 2.6 2.6v.4c0 1.2-1 2.1-2.1 2.1H26.5z"
        fill={art['green-lo']}
      />
      {/* leg shield + steering column */}
      <Solid
        d="M38.2 20.4c1.1-1.7 3.5-2.2 5.2-.9l2.6 2c1.4 1.1 2.2 2.8 2.2 4.6v13.5c0 2.6-2.1 4.7-4.7 4.7h-3.3c-1.5 0-2.6-1.4-2.3-2.9l2.6-12.4c.3-1.6 0-3.2-.9-4.5z"
        hue="green"
        fill={fill}
      />
      {/* front mudguard over the wheel */}
      <Path
        d="M39.4 46c.7-4.5 4.3-7.9 8.4-7.9s7.7 3.4 8.4 7.9h-3.1c-.6-2.8-2.7-4.8-5.3-4.8s-4.7 2-5.3 4.8z"
        fill={fill('green')}
      />
      {/* seat */}
      <Path
        d="M12.8 27.6c0-2 1.6-3.6 3.6-3.6h13c2 0 3.4 1.9 2.8 3.8l-.5 1.4H12.8z"
        fill={art.tire}
      />
      <Path d="M15.5 25.6h11" strokeWidth={1.2} {...gloss} strokeOpacity={0.35} />
      {/* handlebar, grip and mirrors */}
      <Path d="M43.6 20.6l1.4-5.2" stroke={art.tire} strokeWidth={2.6} strokeLinecap="round" />
      <Path d="M38.8 15.2h11.4" stroke={art.tire} strokeWidth={3} strokeLinecap="round" />
      <Path
        d="M40.4 15l-.9-2.6M48.6 15l.9-2.6"
        stroke={art.tire}
        strokeWidth={1.3}
        strokeLinecap="round"
      />
      <Circle
        cx={39.2}
        cy={11.2}
        r={1.6}
        fill={fill('glass')}
        stroke={art.tire}
        strokeWidth={1.2}
      />
      <Circle
        cx={49.8}
        cy={11.2}
        r={1.6}
        fill={fill('glass')}
        stroke={art.tire}
        strokeWidth={1.2}
      />
      {/* headlight with highlight, tail light, RouteShare lime stripe */}
      <Circle
        cx={46.2}
        cy={25.6}
        r={3}
        fill={fill('lime')}
        stroke={art['green-lo']}
        strokeWidth={1}
      />
      <Circle cx={45.3} cy={24.7} r={0.9} fill={art['paper-hi']} />
      <Rect x={8.6} y={35.2} width={2.4} height={3.4} rx={1.1} fill={fill('red')} />
      <Path
        d="M12.5 38.6c4.5-.4 10-.4 18.5.2"
        stroke={fill('lime')}
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
      />
      {/* gloss */}
      <Path d="M13.2 36.5c.9-3.4 3.9-6 7.8-6.2h7" strokeWidth={2} {...gloss} />
      <Path d="M41.6 22.6l2.6 2" strokeWidth={1.6} {...gloss} />
    </>
  ),

  calendar: ({ fill }) => (
    <>
      <Rect x={12.5} y={19} width={37} height={34} rx={8} fill={art['paper-lo']} />
      <Rect x={11} y={16} width={37} height={34} rx={8} fill={fill('paper')} />
      <Path d="M11 24a8 8 0 0 1 8-8h21a8 8 0 0 1 8 8v3H11z" fill={fill('green')} />
      <Rect x={18.5} y={11} width={4} height={9} rx={2} fill={art.steel} />
      <Rect x={36.5} y={11} width={4} height={9} rx={2} fill={art.steel} />
      {[17, 25, 33].flatMap((x) =>
        [32, 39].map((y) => (
          <Rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={4.5}
            height={4}
            rx={1.4}
            fill={x === 25 && y === 32 ? fill('lime') : art['paper-lo']}
          />
        )),
      )}
      <Path d="M15 21c.8-1.4 2.2-2.2 4-2.2h8" strokeWidth={1.6} {...gloss} />
      <Badge cx={47} cy={46} r={10} hue="amber" fill={fill}>
        <Circle cx={47} cy={46} r={6.6} fill={art['paper-hi']} />
        <Path
          d="M47 42v4.3l2.8 1.9"
          stroke={art.ink}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
      </Badge>
    </>
  ),

  repeat: ({ fill }) => {
    // Two 16-unit arcs; arrowheads sit on each arc end, aligned to its tangent.
    const arcs = 'M16 33a16 16 0 0 1 27.3-11.3M48 31a16 16 0 0 1-27.3 11.3';
    const heads = 'M47.2 16.4L38 25.6l10.2 1zM16.8 47.6l9.2-9.2-10.2-1z';
    return (
      <>
        <G transform={DEPTH}>
          <Path
            d={arcs}
            stroke={art['green-lo']}
            strokeWidth={8}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d={heads}
            fill={art['green-lo']}
            stroke={art['green-lo']}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </G>
        <Path d={arcs} stroke={fill('green')} strokeWidth={8} strokeLinecap="round" fill="none" />
        <Path
          d={heads}
          fill={fill('green')}
          stroke={fill('green')}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Path d="M18.6 29.5a13.5 13.5 0 0 1 9.4-10.6" strokeWidth={2} {...gloss} />
        <Circle cx={32} cy={32} r={5} fill={fill('lime')} />
      </>
    );
  },

  wallet: ({ fill }) => (
    <>
      <G transform="rotate(-9 30 20)">
        <Rect x={16} y={11} width={30} height={19} rx={4} fill={fill('lime')} />
        <Rect x={16} y={16} width={30} height={3.5} fill={art['lime-lo']} />
      </G>
      <Rect x={11.5} y={22} width={42} height={31} rx={8} fill={art['green-lo']} />
      <Rect x={10} y={19} width={42} height={31} rx={8} fill={fill('green')} />
      <Path d="M35 29.5h17v13H35a6.5 6.5 0 0 1 0-13z" fill={art['green-lo']} />
      <Circle cx={36.5} cy={36} r={2.6} fill={fill('lime')} />
      <Path d="M15 23.5h20" strokeWidth={2} {...gloss} />
    </>
  ),

  history: ({ fill }) => (
    <>
      <Circle cx={33.5} cy={34.5} r={19} fill={art['blue-lo']} />
      <Circle cx={32} cy={31.5} r={19} fill={fill('blue')} />
      <Circle cx={32} cy={31.5} r={14} fill={fill('paper')} />
      {[0, 90, 180, 270].map((deg) => (
        <Circle
          key={deg}
          cx={32 + 10.5 * Math.sin((deg * Math.PI) / 180)}
          cy={31.5 - 10.5 * Math.cos((deg * Math.PI) / 180)}
          r={1.3}
          fill={art['paper-lo']}
        />
      ))}
      <Path
        d="M32 23.5V32l6 4"
        stroke={art.ink}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path d="M18.5 25a15 15 0 0 1 8-8.5" strokeWidth={2.2} {...gloss} />
      <Badge cx={15} cy={47} r={8} hue="lime" fill={fill}>
        <Path
          d="M11.8 47.5a3.6 3.6 0 1 0 1.2-3"
          stroke={art.ink}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M11 42.2v3.3h3.3"
          stroke={art.ink}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Badge>
    </>
  ),

  shield: ({ fill }) => {
    const d = 'M32 8l18 6.8v13.6c0 12-7.7 21.6-18 25.6-10.3-4-18-13.6-18-25.6V14.8z';
    return (
      <>
        <Solid d={d} hue="green" fill={fill} />
        <Path
          d="M32 8v46c-10.3-4-18-13.6-18-25.6V14.8z"
          fill={art['paper-hi']}
          fillOpacity={0.14}
        />
        <Path
          d="M23.5 31l6 6 11-12"
          stroke={fill('lime')}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Path d="M18 17.5l11-4.2" strokeWidth={2} {...gloss} />
      </>
    );
  },

  bell: ({ fill }) => (
    <>
      <Circle cx={33.5} cy={13} r={3.2} fill={art['amber-lo']} />
      <Solid
        d="M32 12c-8.3 0-14.5 6.2-14.5 14.5v8.8l-4.1 6.1c-.8 1.2.1 2.8 1.5 2.8h34.2c1.4 0 2.3-1.6 1.5-2.8l-4.1-6.1v-8.8C46.5 18.2 40.3 12 32 12z"
        hue="amber"
        fill={fill}
      />
      <Circle cx={32} cy={48.5} r={4.6} fill={art['amber-lo']} />
      <Path d="M22.5 27c0-4.4 2.9-8 7-9" strokeWidth={2.4} {...gloss} />
      <Badge cx={46} cy={15} r={6.5} hue="red" fill={fill} />
    </>
  ),

  pin: ({ fill }) => (
    <>
      <Solid
        d="M32 6.5c-9.7 0-17.5 7.6-17.5 17.1C14.5 36.4 32 52 32 52s17.5-15.6 17.5-28.4C49.5 14.1 41.7 6.5 32 6.5z"
        hue="green"
        fill={fill}
      />
      <Circle cx={32} cy={23.5} r={7.5} fill={art['paper-hi']} />
      <Circle cx={32} cy={23.5} r={3.6} fill={fill('lime')} />
      <Path d="M20 20c1.2-4.4 4.6-7.6 9-8.6" strokeWidth={2.2} {...gloss} />
    </>
  ),

  chat: ({ fill }) => (
    <>
      <Solid
        d="M33 12h14a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-1l1 6-7-6h-7a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z"
        hue="lime"
        fill={fill}
      />
      <Solid
        d="M17 21h18a8 8 0 0 1 8 8v9a8 8 0 0 1-8 8H24l-8 6.5 1-6.6A8 8 0 0 1 9 38v-9a8 8 0 0 1 8-8z"
        hue="green"
        fill={fill}
      />
      {[19, 26, 33].map((cx) => (
        <Circle key={cx} cx={cx} cy={33.5} r={2.5} fill={art['paper-hi']} />
      ))}
      <Path d="M13.5 27.5c.8-1.8 2.4-2.8 4.5-2.8h9" strokeWidth={2} {...gloss} />
    </>
  ),

  star: ({ fill }) => {
    const d =
      'M32 8.5l6.8 14.2 15.4 2-11.3 10.8 2.8 15.4L32 43.4l-13.7 7.5 2.8-15.4L9.8 24.7l15.4-2z';
    return (
      <>
        <Path
          d={d}
          fill={art['amber-lo']}
          stroke={art['amber-lo']}
          strokeWidth={4}
          strokeLinejoin="round"
          transform={DEPTH}
        />
        <Path
          d={d}
          fill={fill('amber')}
          stroke={fill('amber')}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <Path d="M32 8.5l6.8 14.2L32 30z" fill={art['paper-hi']} fillOpacity={0.3} />
        <Path d="M15 25.5l9.5-1.3" strokeWidth={2} {...gloss} />
      </>
    );
  },
} satisfies Record<string, Shape>;

export type ArtIconName = keyof typeof shapes;
export const ART_SHAPES: Record<ArtIconName, Shape> = shapes;
export const ART_ICON_NAMES = Object.keys(shapes) as ArtIconName[];
