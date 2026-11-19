import React, { useId } from 'react';
import { Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';
import { art } from '@/theme/tokens';

function Face({ x, y, driver = false }: { x: number; y: number; driver?: boolean }) {
  return (
    <G transform={`translate(${x} ${y})`}>
      <Ellipse cy={-1} rx={4.1} ry={4.8} fill={art.hair} />
      <Path
        d="M-3.4 0Q-1.7-0.3-0.7-2.6Q1-0.9 3.3-0.8L3.1 1.8Q2.4 4 0 4Q-2.8 3.8-3.4 0Z"
        fill={art.skin}
      />
      <Path d="M-1.7 0.6h0.1M1 0.6h0.1" stroke={art.hair} strokeWidth={0.7} strokeLinecap="round" />
      <Path
        d={driver ? 'M-1.7 1.7q1.5-0.9 3.1 0l-0.2 0.8h-2.6Z' : 'M-1.1 2q1 0.8 2 0'}
        stroke={art.hair}
        strokeWidth={0.55}
        fill={driver ? art.hair : 'none'}
      />
    </G>
  );
}

export function CarpoolArt() {
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const paint = `carpool-paint-${id}`;
  const hood = `carpool-hood-${id}`;

  return (
    <>
      <Defs>
        <LinearGradient id={paint} x1="0%" y1="0%" x2="75%" y2="100%">
          <Stop offset="0" stopColor={art['carpool-body']} />
          <Stop offset="1" stopColor={art['carpool-trim']} />
        </LinearGradient>
        <LinearGradient id={hood} x1="0%" y1="0%" x2="40%" y2="100%">
          <Stop offset="0" stopColor={art['carpool-glass']} />
          <Stop offset="0.65" stopColor={art['carpool-body']} />
          <Stop offset="1" stopColor={art['carpool-trim']} />
        </LinearGradient>
      </Defs>

      {/* Rear deck, seats and the two rows of occupants. */}
      <Path d="M15 32L46 22Q57 20 63 27L64 33L39 48Z" fill={art['carpool-trim']} />
      <Path d="M32 24L30 17Q34 12 41 14L46 19L43 28Z" fill={art['carpool-terracotta']} />
      <Face x={35.8} y={10.2} />
      <Path d="M47 27L46 18Q51 14 56 16Q60 18 59 23L58 27Z" fill={art['blue-hi']} />
      <Path d="M47 15Q46 7 51.5 7Q57 7 57 14L55.5 20L48 19Z" fill={art.blue} />
      <Ellipse cx={51.8} cy={13.2} rx={2.8} ry={3.9} fill={art.skin} />
      <Path d="M51 14.3q0.9 0.8 1.7 0" stroke={art.hair} strokeWidth={0.55} fill="none" />
      <Path d="M13 29L12 22Q16 17 22 18Q27 19 29 26L27 33Z" fill={art['amber-lo']} />
      <Face x={19.8} y={14.8} />
      <Path d="M30 36L31 27Q33 22 39 22Q46 22 47 31L44 36L39 40Z" fill={art['green-lo']} />
      <Face x={41} y={21} driver />
      <Path d="M34 34Q35 29 31 28Q27 28 26 31" fill="none" stroke={art.tire} strokeWidth={1.5} />
      <Path
        d="M31 32Q29 31 29 29M43 31Q40 35 34 32"
        fill="none"
        stroke={art.skin}
        strokeWidth={2.6}
        strokeLinecap="round"
      />

      {/* Tires sit behind the painted wheel arches. */}
      {[
        { x: 57.5, y: 41.5 },
        { x: 33.8, y: 53.4 },
      ].map(({ x, y }) => (
        <G key={x} transform={`translate(${x} ${y}) rotate(19)`}>
          <Ellipse cx={-2} rx={6.5} ry={8.3} fill={art['mono-dark']} />
          <Ellipse rx={5.6} ry={8.3} fill={art.tire} />
          <Ellipse rx={3.1} ry={5} fill={art.steel} />
          <Ellipse rx={1.8} ry={3.6} fill={art['mono-right']} />
        </G>
      ))}
      <Path
        d="M26 45L36 36Q52 31 61 25Q65 27 65 34L63 41C64 35 61 32 57 33Q52 35 51 45L40 53C41 46 38 42 34 44Q28 46 27 56L23 58Z"
        fill={`url(#${paint})`}
      />
      <Path
        d="M50 44L41 50M44 38L46.5 37"
        stroke={art['carpool-trim']}
        strokeWidth={1}
        strokeLinecap="round"
      />

      {/* Windshield frame, mirror and rounded hood define the front three-quarter view. */}
      <Path
        d="M12 31L17 23Q18 21 20 22L35 26Q38 27 37 30L34 38Z"
        fill={art['carpool-glass']}
        fillOpacity={0.28}
        stroke={art['carpool-trim']}
        strokeWidth={1.55}
        strokeLinejoin="round"
      />
      <Path
        d="M12 31Q22 35 34 38Q29 41 26 47L25 54Q16 58 5 52Q1 50 2 44Q3 37 12 31Z"
        fill={`url(#${hood})`}
      />
      <Path
        d="M12 33Q21 36 29 38"
        fill="none"
        stroke={art['carpool-mint']}
        strokeOpacity={0.65}
        strokeWidth={0.9}
        strokeLinecap="round"
      />
      <Path d="M2.4 45Q7 51 26 50L25 56Q18 60 6 54Q2 52 2.4 45Z" fill={art['carpool-trim']} />
      <Path d="M4 50Q10 54 20 55L19 57Q10 56 5 53Z" fill={art.tire} />
      <Path
        d="M4 42Q5 44 8 45M15 47Q20 48 23 46"
        fill="none"
        stroke={art['paper-hi']}
        strokeWidth={1.75}
        strokeLinecap="round"
      />
      <Ellipse cx={36.5} cy={36.5} rx={3.1} ry={1.8} fill={art['carpool-trim']} />
    </>
  );
}
