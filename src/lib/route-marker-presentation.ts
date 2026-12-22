import type { GoongMapMarker } from '@/components/map/goong-map.types';
import { colors, mapColors } from '@/theme/colors';

export const ORIGIN_DOT = {
  size: 14,
  compactSize: 10,
  ringWidth: 3,
  compactRingWidth: 2,
  color: colors.primary,
  ringColor: colors.primarySoft,
} as const;

export const DRIVER_PIN_PATH = 'M12 23C10 21 4 15.8 4 9.5a8 8 0 1 1 16 0c0 6.3-6 11.5-8 13.5Z';

export const DROPOFF_NEEDLE_PATH = 'M10.7 10H13.3L12 24Z';
export const DROPOFF_HEAD_PATH = 'M19 8a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z';

export function driverPinStyle(variant: GoongMapMarker['variant']) {
  switch (variant) {
    case 'driver-pickup':
      return { size: 20, fill: mapColors.pickup, stroke: colors.white, symbol: 'dot' } as const;
    case 'driver-dropoff':
      return {
        size: 22,
        fill: mapColors.dropoff,
        stroke: colors.white,
        symbol: 'needle',
      } as const;
    case 'driver-mixed-stop':
      return {
        size: 20,
        fill: colors.white,
        stroke: mapColors.passengerMixed,
        symbol: 'none',
      } as const;
    default:
      return undefined;
  }
}
export function routeWidth(zoom: number) {
  return Math.max(4, Math.min(8, 4 + ((zoom - 11) * 4) / 7));
}
export const STOP_LABEL_ZOOM = 16;
export const STOP_FOCUS_ZOOM = 17;
export function stopMapName(title: string) {
  return title
    .replace(/^Điểm dừng:\s*/i, '')
    .split(',')[0]
    .trim();
}
export function restDotSize(zoom: number) {
  return zoom <= 11 ? 0 : Math.round(routeWidth(zoom) * 1.35);
}

export function routeMarkerPresentation(
  marker: Pick<GoongMapMarker, 'variant' | 'role' | 'color' | 'label'>,
) {
  const kind: 'origin' | 'destination' | 'pickup' | 'rest' | 'rest-pin' =
    marker.role === 'origin'
      ? marker.variant === 'pin'
        ? 'pickup'
        : 'origin'
      : marker.role === 'destination' ||
          marker.color?.toLowerCase() === mapColors.dropoff.toLowerCase()
        ? 'destination'
        : marker.color?.toLowerCase() === mapColors.pickup.toLowerCase()
          ? 'pickup'
          : marker.variant === 'pin'
            ? 'rest-pin'
            : 'rest';
  const value = Number(marker.label);
  const index = marker.label && Number.isInteger(value) && value > 0 ? value : undefined;
  const floating =
    marker.variant === 'navigation' ||
    marker.variant === 'vehicle' ||
    marker.variant === 'user' ||
    (!marker.role && !marker.variant);
  return {
    kind,
    index,
    anchor:
      !floating &&
      (driverPinStyle(marker.variant) ||
        kind === 'pickup' ||
        kind === 'destination' ||
        kind === 'rest-pin')
        ? ('bottom' as const)
        : ('center' as const),
  };
}
