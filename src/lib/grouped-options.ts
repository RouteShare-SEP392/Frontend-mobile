import type { BookingMatch } from './booking-api-adapter';
export function passageKey(m: BookingMatch) {
  return JSON.stringify([
    m.pickupTripLegId,
    Number(m.pickupFraction),
    m.dropoffTripLegId,
    Number(m.dropoffFraction),
  ]);
}
export function mergeOptions<T extends BookingMatch>(
  options: T[],
  selected: BookingMatch | undefined,
  limit: number,
) {
  const current = selected && options.find((o) => passageKey(o) === passageKey(selected));
  return {
    rows: (current ? [current, ...options.filter((o) => o !== current)] : options).slice(0, limit),
    missing: !!selected && !current,
  };
}
