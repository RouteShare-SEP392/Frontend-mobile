/**
 * Uber-style exploration (dev-only): solid, geometric single-colour glyphs on a 24 grid.
 * Details are knocked out with even-odd fills (check in shield, clock hands, car windows).
 * Original paths drawn for RouteShare — no Uber assets are used.
 */
import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { resolveTone, type IconTone } from '@/components/ui/icon';

const circ = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

function gear() {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? 10 : 7.6;
    const a = (i / 16) * Math.PI * 2 + Math.PI / 16;
    pts.push(`${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}z${circ(12, 12, 3.2)}`;
}

const GLYPHS = {
  home: 'M12 2.8l9.2 7.6V20a1 1 0 0 1-1 1h-5.6v-6.2H9.4V21H3.8a1 1 0 0 1-1-1v-9.6z',
  services: [4, 12, 20].flatMap((x) => [4, 12, 20].map((y) => circ(x, y, 2.4))).join(''),
  activity:
    'M5.5 2h13a1 1 0 0 1 1 1v19l-3-2-2.2 2-2.3-2-2.3 2-2.2-2-3 2V3a1 1 0 0 1 1-1zM8 7h8v2H8zM8 11h8v2H8zM8 15h5v2H8z',
  account: `${circ(12, 7.2, 4.4)}M3.6 21.5c.4-4.6 4-7.6 8.4-7.6s8 3 8.4 7.6z`,
  car: 'M4.8 10.6l1.7-4.4a2 2 0 0 1 1.9-1.3h7.2a2 2 0 0 1 1.9 1.3l1.7 4.4h.3a1.5 1.5 0 0 1 1.5 1.5V17a1 1 0 0 1-1 1h-1a2.6 2.6 0 0 1-5 0H9.5a2.6 2.6 0 0 1-5 0h-1a1 1 0 0 1-1-1v-4.9a1.5 1.5 0 0 1 1.5-1.5zM7.2 10.6h9.6l-1.1-3H8.3z',
  bike: `M5.2 19.8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM18.8 19.8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM3 13.4c.4-2.4 2.4-4 4.8-4H11v4.4h3.6L13 5.2h-1.5V3.4h3.2l2.4 10.8c-.9.3-1.7.9-2.2 1.8H8.4a3.4 3.4 0 0 0-5.4-2.6z`,
  calendar:
    'M7 2h2.2v2h5.6V2H17v2h2.2a1.8 1.8 0 0 1 1.8 1.8v14.4a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 20.2V5.8A1.8 1.8 0 0 1 4.8 4H7zM6 11v3h3v-3zm4.5 0v3h3v-3zm4.5 0v3h3v-3zM6 15.6v3h3v-3zm4.5 0v3h3v-3z',
  repeat:
    'M16.6 2.4L21 6.8l-4.4 4.4V8.3H7.2A1.7 1.7 0 0 0 5.5 10v2.2H2.8V10a4.4 4.4 0 0 1 4.4-4.4h9.4zM7.4 21.6L3 17.2l4.4-4.4v2.9h9.4a1.7 1.7 0 0 0 1.7-1.7v-2.2h2.7V14a4.4 4.4 0 0 1-4.4 4.4H7.4z',
  wallet:
    'M5 4.5h12.5v2.7H5.3a.6.6 0 0 0 0 1.1H19a2 2 0 0 1 2 2v9.2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM15.5 12.6a2 2 0 0 0 0 4H21v-4z',
  shield:
    'M12 1.8l8.4 3.2v6.6c0 5.3-3.6 9.7-8.4 10.9-4.8-1.2-8.4-5.6-8.4-10.9V5zM10.6 15.8l6-6-1.6-1.6-4.4 4.4-2-2L7 12.2z',
  bell: 'M12 2a1.6 1.6 0 0 1 1.6 1.6v.6A6.2 6.2 0 0 1 18.2 10v4.4l2.2 2.7V18.6H3.6v-1.5l2.2-2.7V10a6.2 6.2 0 0 1 4.6-5.8v-.6A1.6 1.6 0 0 1 12 2zM9.3 19.8h5.4a2.7 2.7 0 0 1-5.4 0z',
  chat: `M4.2 3.6h15.6a2 2 0 0 1 2 2v10.2a2 2 0 0 1-2 2H9.4L4.2 22v-4.2a2 2 0 0 1-2-2V5.6a2 2 0 0 1 2-2z${circ(7.6, 10.7, 1.4)}${circ(12, 10.7, 1.4)}${circ(16.4, 10.7, 1.4)}`,
  pin: `M12 1.8a7.4 7.4 0 0 1 7.4 7.4c0 5.4-7.4 13-7.4 13S4.6 14.6 4.6 9.2A7.4 7.4 0 0 1 12 1.8z${circ(12, 9.2, 2.7)}`,
  star: 'M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.6 5.7 21l1.3-7-5.1-4.9 7-.9z',
  history: `${circ(12, 12, 10)}M10.8 6h2.4v5.4l3.8 2.3-1.2 2-5-3z`,
  settings: gear(),
  info: `${circ(12, 12, 10)}M10.8 10.4h2.4V17h-2.4z${circ(12, 7.6, 1.4)}`,
  publish: `${circ(12, 12, 10)}M10.8 6.8h2.4v4h4v2.4h-4v4h-2.4v-4h-4v-2.4h4z`,
  phone:
    'M4.6 2.4h2.6l1.8 4.9-2.2 1.6a12 12 0 0 0 6.3 6.3l1.6-2.2 4.9 1.8v2.6a2 2 0 0 1-2.1 2A17.4 17.4 0 0 1 2.6 4.5a2 2 0 0 1 2-2.1z',
  flag: 'M5 2h2.2v20H5zM8.6 3h10.6l-2.4 4.6 2.4 4.6H8.6z',
  cancel: `${circ(12, 12, 10)}M8.2 9.6l1.4-1.4 2.4 2.4 2.4-2.4 1.4 1.4-2.4 2.4 2.4 2.4-1.4 1.4-2.4-2.4-2.4 2.4-1.4-1.4 2.4-2.4z`,
  users: `${circ(9, 7.6, 3.6)}M2 20.4c.3-3.9 3.2-6.6 7-6.6s6.7 2.7 7 6.6z${circ(17.2, 8.4, 2.8)}M17.8 13.6c2.6.4 4.1 2.6 4.2 5.8h-4.3c-.2-2.1-1-3.9-2.3-5.2.7-.4 1.5-.6 2.4-.6z`,
  earnings: 'M3 19.6h18V22H3zM4 12h3.6v6.4H4zM10.2 8h3.6v10.4h-3.6zM16.4 3.6H20v14.8h-3.6z',
  logout:
    'M3 3h10.4v4.2h-2.4V5.4H5.4v13.2H11v-1.8h2.4V21H3zM16.2 7.4l4.6 4.6-4.6 4.6v-3.4H9v-2.4h7.2z',
  key: `${circ(7.6, 12, 5.2)}${circ(7.6, 12, 2)}M13.2 10.8H22v2.4h-2v3h-2.4v-3h-1.8v2.2h-2.4v-2.2h-.2z`,
  briefcase:
    'M9 3h6a2 2 0 0 1 2 2v1.6h3a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.6a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2zm.4 2.2v1.4h5.2V5.2z',
  cash: `M2 5.6h20v12.8H2z${circ(12, 12, 3)}M4.4 8h2.4v2.4H4.4zM17.2 13.6h2.4V16h-2.4z`,
  card: 'M4 4.6h16a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6.6a2 2 0 0 1 2-2zM2 8.4v3h20v-3zM5 14.4h5.4v2.2H5z',
  idcard: `M4 3.4h16a2 2 0 0 1 2 2v13.2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5.4a2 2 0 0 1 2-2z${circ(8.2, 9.6, 2.4)}M4.9 16.6c.4-2 1.6-3.2 3.3-3.2s2.9 1.2 3.3 3.2zM13.6 8.4h6v2.2h-6zM13.6 12.6h6v2.2h-6z`,
  bank: 'M12 1.8l10 5v2.4H2V6.8zM4 10.6h3v7H4zM10.5 10.6h3v7h-3zM17 10.6h3v7h-3zM2 19h20v3H2z',
  mic: 'M12 2a3.6 3.6 0 0 1 3.6 3.6v6a3.6 3.6 0 0 1-7.2 0v-6A3.6 3.6 0 0 1 12 2zM5 11h2.2a4.8 4.8 0 0 0 9.6 0H19a7 7 0 0 1-5.8 6.9V20H16v2H8v-2h2.8v-2.1A7 7 0 0 1 5 11z',
  pencil: 'M16.2 2.6l5.2 5.2-1.9 1.9-5.2-5.2zM12.9 5.9l5.2 5.2-9.5 9.5-5.6.8.8-5.6z',
  smartphone:
    'M7 1.4h10a2 2 0 0 1 2 2v17.2a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V3.4a2 2 0 0 1 2-2zM10 18.4h4v1.6h-4z',
  share: `${circ(18, 5, 2.8)}${circ(6, 12, 2.8)}${circ(18, 19, 2.8)}M8.6 10.2l6.5-3.8 1 1.7-6.5 3.8zM9.6 13.9l6.5 3.8-1 1.7-6.5-3.8z`,
} as const;

export type UberGlyphName = keyof typeof GLYPHS;
export const UBER_GLYPH_NAMES = Object.keys(GLYPHS) as UberGlyphName[];

export function UberGlyph({
  name,
  size = 24,
  tone = 'ink',
}: {
  name: UberGlyphName;
  size?: number;
  tone?: IconTone;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={GLYPHS[name]} fill={resolveTone(tone)} fillRule="evenodd" />
    </Svg>
  );
}
