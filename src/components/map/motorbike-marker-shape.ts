// Compact top-down scooter outline, used as a small glyph in booking timelines.
export const MOTORBIKE_SILHOUETTE =
  'M12 2c1.7 0 2.6 1.4 2.6 3.2v3.2l5 2a1.7 1.7 0 0 1-1.2 3.2l-3.1-1.1-.6 4.1c3 2.2 4.6 5.5 4.6 9v4.2c0 3-1.6 4.8-4.6 5.4v.4a2.7 2.7 0 0 1-5.4 0v-.4c-3-.6-4.6-2.4-4.6-5.4v-4.2c0-3.5 1.6-6.8 4.6-9l-.6-4.1-3.1 1.1a1.7 1.7 0 0 1-1.2-3.2l5-2V5.2C9.4 3.4 10.3 2 12 2Z';

type MarkerPart =
  | { tag: 'rect'; x: number; y: number; width: number; height: number; rx: number }
  | { tag: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { tag: 'circle'; cx: number; cy: number; r: number }
  | { tag: 'path'; d: string };
export type MotorbikeMarkerPart = MarkerPart & {
  fill?: string;
  opacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeLinecap?: 'round';
};
export interface MotorbikeMarkerPalette {
  shadow: string;
  body: string;
  frame: string;
  rider: string;
  helmet: string;
}

export const MOTORBIKE_MARKER_VIEWBOX = '0 0 28 44';
/** Rendered width/height ratio of the 28×44 viewBox. */
export const MOTORBIKE_MARKER_ASPECT = 28 / 44;

/**
 * Live-tracking motorbike seen from above with its front wheel pointing up (north):
 * wheels, handlebar, a light body and a helmeted rider, so the marker reads as a
 * ridden motorbike at map scale. Android and web render these same parts.
 */
export function motorbikeMarkerParts(c: MotorbikeMarkerPalette): MotorbikeMarkerPart[] {
  return [
    { tag: 'ellipse', cx: 14, cy: 23, rx: 10, ry: 20, fill: c.shadow, opacity: 0.16 },
    { tag: 'rect', x: 11.5, y: 1, width: 5, height: 9, rx: 2.5, fill: c.frame },
    { tag: 'rect', x: 11.5, y: 34, width: 5, height: 9, rx: 2.5, fill: c.frame },
    {
      tag: 'rect',
      x: 8,
      y: 7,
      width: 12,
      height: 31,
      rx: 6,
      fill: c.body,
      stroke: c.frame,
      strokeWidth: 1.4,
    },
    { tag: 'rect', x: 3, y: 9.5, width: 22, height: 3, rx: 1.5, fill: c.frame },
    {
      tag: 'path',
      d: 'M7.5 22 L5.5 12 M20.5 22 L22.5 12',
      stroke: c.rider,
      strokeWidth: 3,
      strokeLinecap: 'round',
    },
    { tag: 'ellipse', cx: 14, cy: 24, rx: 8, ry: 5, fill: c.rider },
    { tag: 'circle', cx: 14, cy: 21, r: 5, fill: c.helmet, stroke: c.body, strokeWidth: 1.2 },
    {
      tag: 'path',
      d: 'M10.6 19.2 A4 4 0 0 1 17.4 19.2 L16 20.4 A2.4 2.4 0 0 0 12 20.4 Z',
      fill: c.frame,
    },
  ];
}

const SVG_ATTR: Record<string, string> = {
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
};

/** The same marker as a square, centered SVG string for DOM-based (web) map markers. */
export function motorbikeMarkerSvg(c: MotorbikeMarkerPalette, size: number): string {
  const body = motorbikeMarkerParts(c)
    .map(({ tag, ...attrs }) => {
      const list = Object.entries(attrs)
        .map(([key, value]) => `${SVG_ATTR[key] ?? key}="${value}"`)
        .join(' ');
      return `<${tag} ${list}/>`;
    })
    .join('');
  return `<svg width="${size}" height="${size}" viewBox="${MOTORBIKE_MARKER_VIEWBOX}">${body}</svg>`;
}
