/**
 * Color tokens for StyleSheet / icon `color` props — palette "Rêu / Chanh".
 * NativeWind classNames use the same values via tailwind.config.js
 * (brand-*, accent, ink, muted, canvas). Change a brand color here AND there.
 */
export const colors = {
  primary: '#1F5C45', // Rêu 700
  primaryDark: '#143D2E', // Rêu 900 — pressed, text on lime
  primaryDeep: '#143D2E', // Rêu 900
  primaryBright: '#1F5C45', // Rêu 700
  primarySoft: '#EAF4EE', // Rêu 50
  primaryBorder: '#C7D6D0', // light moss
  accent: '#C8F25A', // Chanh 400 — selected chip, destination marker, highlight badge
  onAccent: '#143D2E', // text/icons on lime
  serviceBlue: '#2563eb', // "Lịch cố định" tile
  serviceViolet: '#7c3aed', // "Ví" tile
  star: '#f59e0b',
  warning: '#d97706',
  danger: '#ef4444',
  info: '#2563eb',
  infoSoft: '#bfdbfe',
  white: '#ffffff',
  black: '#000000',
  text: '#1A1F1C', // main text
  textStrong: '#1A1F1C',
  textBody: '#1A1F1C',
  textSecondary: '#5B6660', // secondary text
  textMuted: '#5B6660',
  textSubtle: '#9ca3af', // placeholders / inactive icons only
  border: '#e5e7eb',
  borderStrong: '#d1d5db',
  surfaceMuted: '#f3f4f6',
  canvas: '#F6F8F6', // page background
} as const;

/** Shared semantic map roles; do not reuse service-category colors for GPS. */
export const mapColors = {
  user: colors.info,
  pickup: colors.primary,
  dropoff: colors.danger,
  rest: colors.warning,
  vehicle: colors.white,
  vehicleOutline: colors.textStrong,
} as const;
