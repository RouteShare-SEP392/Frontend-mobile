/**
 * RouteShare design tokens — the single source of truth for colours.
 *
 * Plain CommonJS on purpose: tailwind.config.js requires it from Node at
 * build time, and src/theme/colors.ts imports it for JS colour props.
 *
 * Layers (see design-system plan):
 *  - palette:  raw ramps. Only referenced inside this file.
 *  - semantic: what screens and components use (className or colors.*).
 *  - map:      roles for map markers and the map stand-in.
 *
 * Primary direction: A "Rêu / Chanh" (pending team sign-off). Changing the
 * direction means editing palette values here; token NAMES stay stable.
 * Keep values as 6-digit hex so NativeWind opacity modifiers (bg-ink/50) work.
 * Letter case mirrors the previous colors.ts literals because tests compare
 * exact strings; keep it when editing.
 */

const palette = {
  brand: {
    50: '#EAF4EE',
    100: '#D5E9DD',
    200: '#C7D6D0',
    300: '#9FC2B0',
    400: '#5E9A7E',
    500: '#2F7A5A',
    600: '#25684E',
    700: '#1F5C45',
    800: '#1A4D3A',
    900: '#143D2E',
  },
  lime: { 300: '#DDF79A', 400: '#C8F25A', 500: '#B5E03F' },
  // Values 100–400 and 600/900 match the colours already used by the app so
  // this PR changes no pixels; tinting the whole ramp is a later decision.
  neutral: {
    50: '#F6F8F6',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#7A847E',
    600: '#5B6660',
    700: '#414A45',
    800: '#2B322E',
    900: '#1A1F1C',
  },
  red: { 50: '#FEF2F2', 100: '#FEE2E2', 500: '#ef4444', 600: '#DC2626', 700: '#B91C1C' },
  orange: { 50: '#FFF7ED', 700: '#C2410C' },
  amber: { 50: '#FFFBEB', 100: '#FEF3C7', 500: '#f59e0b', 600: '#d97706', 700: '#B45309' },
  green: { 50: '#F0FDF4', 100: '#DCFCE7', 600: '#16A34A', 700: '#15803D' },
  blue: { 50: '#EFF6FF', 200: '#bfdbfe', 600: '#2563eb', 700: '#1D4ED8' },
  violet: { 50: '#F5F3FF', 600: '#7c3aed' },
  indigo: { 700: '#4338ca' },
  white: '#ffffff',
  black: '#000000',
};

const semantic = {
  primary: palette.brand[700],
  'primary-strong': palette.brand[900], // pressed state, deep surfaces, text on accent
  'primary-soft': palette.brand[50],
  'selection-soft': '#F3F9F5',
  'primary-border': palette.brand[200],
  'on-primary': palette.white,

  accent: palette.lime[400],
  'on-accent': palette.brand[900],

  ink: palette.neutral[900],
  muted: palette.neutral[600],
  subtle: palette.neutral[400],

  canvas: palette.neutral[50],
  surface: palette.white,
  'surface-muted': palette.neutral[100],
  border: palette.neutral[200],
  'border-strong': palette.neutral[300],
  'home-fog': '#DCE4E5',
  'home-city-roof': '#E5E9E9',
  'home-city-wall': '#A9B8BA',
  'home-city-shadow': '#768B90',
  'tab-glass': '#EAF5F1',

  success: palette.green[700],
  'success-soft': palette.green[50],
  warning: palette.amber[600],
  'warning-strong': palette.amber[700], // text on warning-soft (AA)
  'warning-soft': palette.amber[50],
  danger: palette.red[500],
  'danger-strong': palette.red[600], // text on danger-soft, pressed danger
  'danger-soft': palette.red[100],
  info: palette.blue[600],
  'info-strong': palette.blue[700],
  'info-soft': palette.blue[50],

  assistantHighlight: '#FAF8FF',
  assistantShell: '#D6CDFF',
  assistantShade: '#8B70DA',
  assistantVisor: '#45346E',
  assistantVisorDark: '#211733',
  assistantShadow: '#594194',
  assistantAntenna: '#8870C4',
  assistantLight: '#B693FF',
  assistantSide: '#8065C1',
  assistantFace: '#E6D8FF',
  star: palette.amber[500],
  'service-violet': palette.violet[600],
  'service-violet-soft': palette.violet[50],
  expiring: palette.orange[700], // "Sắp hết hạn" pill text
  'expiring-soft': palette.orange[50],
  recurring: palette.indigo[700], // "Định kỳ" badge/icon
};

const map = {
  user: palette.blue[600],
  pickup: palette.brand[700],
  dropoff: palette.red[500],
  rest: palette.amber[600],
  vehicle: palette.white,
  'vehicle-outline': palette.neutral[900],
  'motorbike-frame': palette.brand[900], // wheels and handlebar of the live motorbike marker
  'motorbike-rider': palette.brand[700],
  'motorbike-helmet': palette.brand[500],
  land: '#E8EFE9',
  road: palette.white,
  'origin-pin': '#059669',
  'dest-pin': '#EA580C',
  route: '#059669',
  'route-estimated': '#f97316',
  'route-context': '#94a3b8',
  'passenger-pickup': palette.blue[600],
  'passenger-dropoff': palette.violet[600],
  'passenger-mixed': '#4f46e5',
  territory: palette.red[600],
  'territory-text': palette.red[700],
};

// Multi-colour shades for 2.5D illustrated icons (src/components/ui/art-icon).
// Each hue has hi (lit face) → base (body) → lo (side/extrusion). Only ArtIcon reads these.
const art = {
  'green-hi': '#7FD3A2',
  green: '#2E9A68',
  'green-lo': palette.brand[700],
  'lime-hi': '#EEFCC0',
  lime: palette.lime[400],
  'lime-lo': '#93BF2A',
  'amber-hi': '#FFE08A',
  amber: '#F5B841',
  'amber-lo': '#C9851A',
  'blue-hi': '#BDE3FF',
  blue: '#4AA8F0',
  'blue-lo': '#1F6FC2',
  'red-hi': '#FFB3A6',
  red: '#F0614B',
  'red-lo': '#B83A28',
  'paper-hi': palette.white,
  paper: '#EEF3F0',
  'paper-lo': '#C3CEC8',
  'glass-hi': palette.white,
  glass: '#CFEAF7',
  tire: palette.neutral[800],
  steel: '#DCE3DF',
  ink: palette.brand[900],
  shadow: palette.brand[900],
  // Monochrome isometric renders (Uber-style exploration): lit top / left / right faces.
  'mono-top': palette.white,
  'mono-left': '#DDE3E0',
  'mono-right': '#AEB8B3',
  'mono-dark': palette.neutral[800],
  'mono-glass': '#3C4642',
  'carpool-body': '#4F887D',
  'carpool-mint': '#BCD9CB',
  'carpool-trim': '#315D57',
  'carpool-glass': '#8CB2AC',
  'carpool-terracotta': '#C86A45',
  // People in illustrations ("Đi chung" tile).
  skin: '#F2C094',
  hair: '#4A2E22',
};

module.exports = { palette, semantic, map, art };
