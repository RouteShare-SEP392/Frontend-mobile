import type { GoongMapMarker } from '@/components/map/goong-map.types';
import { mapColors } from '@/theme/colors';
export function routeMarkerPresentation(
  marker: Pick<GoongMapMarker, 'variant' | 'role' | 'color' | 'label' | 'stopKind'>,
) {
  const kind: 'origin' | 'destination' | 'pickup' | 'rest' | 'rest-pin' | 'passenger' =
    marker.stopKind === 'passenger'
      ? 'passenger'
      : marker.role === 'origin'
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
      !floating && (kind === 'pickup' || kind === 'destination' || kind === 'rest-pin')
        ? ('bottom' as const)
        : ('center' as const),
  };
}
