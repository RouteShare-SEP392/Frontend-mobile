/**
 * Colour values for JS props (icon `color`, StyleSheet, maps).
 * Values come from src/theme/tokens.js — the single source shared with
 * tailwind.config.js. Never add hex values here; add or change tokens instead.
 *
 * Export names are kept from the previous file so existing imports keep
 * working; prefer the semantic names (see `semanticColors`) in new code.
 */
import { map, palette, semantic } from './tokens';

export const colors = {
  primary: semantic.primary,
  primaryDark: semantic['primary-strong'],
  primaryDeep: semantic['primary-strong'],
  primaryBright: semantic.primary,
  primarySoft: semantic['primary-soft'],
  primaryBorder: semantic['primary-border'],
  onPrimary: semantic['on-primary'],
  accent: semantic.accent,
  onAccent: semantic['on-accent'],
  serviceBlue: semantic.info, // "Lịch cố định" tile
  serviceViolet: semantic['service-violet'], // "Ví" tile
  star: semantic.star,
  success: semantic.success,
  successSoft: semantic['success-soft'],
  warning: semantic.warning,
  warningSoft: semantic['warning-soft'],
  danger: semantic.danger,
  dangerSoft: semantic['danger-soft'],
  dangerStrong: semantic['danger-strong'],
  warningStrong: semantic['warning-strong'],
  recurring: semantic.recurring,
  info: semantic.info,
  infoSoft: palette.blue[200],
  white: palette.white,
  black: palette.black,
  text: semantic.ink,
  textStrong: semantic.ink,
  textBody: semantic.ink,
  textSecondary: semantic.muted,
  textMuted: semantic.muted,
  textSubtle: semantic.subtle, // placeholders / inactive icons only
  surface: semantic.surface,
  border: semantic.border,
  borderStrong: semantic['border-strong'],
  surfaceMuted: semantic['surface-muted'],
  canvas: semantic.canvas, // page background
} as const;

/** Semantic tokens keyed by their className name (e.g. 'primary-soft'). */
export const semanticColors = semantic;

/** Shared semantic map roles; do not reuse service-category colors for GPS. */
export const mapColors = {
  user: map.user,
  pickup: map.pickup,
  dropoff: map.dropoff,
  rest: map.rest,
  vehicle: map.vehicle,
  vehicleOutline: map['vehicle-outline'],
  motorbikeFrame: map['motorbike-frame'],
  motorbikeRider: map['motorbike-rider'],
  motorbikeHelmet: map['motorbike-helmet'],
  land: map.land,
  road: map.road,
  originPin: map['origin-pin'],
  destPin: map['dest-pin'],
  route: map.route,
  routeEstimated: map['route-estimated'],
  routeContext: map['route-context'],
  passengerPickup: map['passenger-pickup'],
  passengerDropoff: map['passenger-dropoff'],
  passengerMixed: map['passenger-mixed'],
  territory: map.territory,
  territoryText: map['territory-text'],
} as const;
