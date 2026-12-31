import type { BookingPreviewApi } from '@/types/booking-api';
import type { GoongCoordinate } from '@/components/map/goong-map.types';

export type MeetingSide = 'pickup' | 'dropoff';
type Pair = Pick<
  BookingPreviewApi,
  | 'pickupTripLegId'
  | 'pickupFraction'
  | 'dropoffTripLegId'
  | 'dropoffFraction'
  | 'pickupLatitude'
  | 'pickupLongitude'
  | 'dropoffLatitude'
  | 'dropoffLongitude'
>;

export function passageOf({
  pickupTripLegId,
  pickupFraction,
  dropoffTripLegId,
  dropoffFraction,
}: Pair) {
  return { pickupTripLegId, pickupFraction, dropoffTripLegId, dropoffFraction };
}

export function mapEditInput(p: Pair, side?: MeetingSide, point?: GoongCoordinate) {
  const chosen = point && { latitude: point.latitude, longitude: point.longitude };
  return {
    searchPassage: passageOf(p),
    selectedPickup:
      side === 'pickup' && chosen
        ? chosen
        : { latitude: p.pickupLatitude, longitude: p.pickupLongitude },
    selectedDropoff:
      side === 'dropoff' && chosen
        ? chosen
        : { latitude: p.dropoffLatitude, longitude: p.dropoffLongitude },
  };
}

export function matchesEditedPassage(before: Pair, after: Pair, side: MeetingSide) {
  const other = side === 'pickup' ? 'dropoffFraction' : 'pickupFraction';
  return (
    before.pickupTripLegId === after.pickupTripLegId &&
    before.dropoffTripLegId === after.dropoffTripLegId &&
    Number(before[other]) === Number(after[other]) &&
    (after.pickupTripLegId !== after.dropoffTripLegId ||
      Number(after.pickupFraction) < Number(after.dropoffFraction))
  );
}
