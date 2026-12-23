import { sortTripResults } from '@/lib/trip-result-sort';

const requested = new Date('2026-11-26T00:30:00Z');

function trip(id: string, departureAt: string, distanceKm: number, isBestMatch: boolean) {
  return { id, departureAt, nearestPickup: { distanceKm }, isBestMatch };
}

const closest = trip('closest', '2026-11-25T23:40:00Z', 0, true);
const nearestTime = trip('nearest-time', '2026-11-26T00:30:00Z', 2.5, false);
const best = trip('best', '2026-11-26T01:15:00Z', 0.5, true);
const trips = [closest, nearestTime, best];

it.each([
  ['best', [best, closest, nearestTime]],
  ['closest', [closest, best, nearestTime]],
  ['soonest', [nearestTime, best, closest]],
] as const)('sorts by %s without filtering or mutating the list', (filter, expected) => {
  expect(sortTripResults(trips, filter, requested)).toEqual(expected);
  expect(trips).toEqual([closest, nearestTime, best]);
});

it('breaks equal distances by pickup offset, then equal offsets by earlier pickup', () => {
  const early = trip('early', '2026-11-26T00:20:00Z', 1, true);
  const late = trip('late', '2026-11-26T00:40:00Z', 1, true);
  const tooEarly = trip('old', '2026-11-26T00:00:00Z', 1, true);
  expect(sortTripResults([late, tooEarly, early], 'closest', requested)).toEqual([
    early,
    late,
    tooEarly,
  ]);
});

it('breaks equivalent matches by both access legs and closest by pickup alone', () => {
  const a = {
    ...best,
    id: 'a',
    pickupWalk: { meters: 100, seconds: 80 },
    dropoffWalk: { meters: 900, seconds: 720 },
  };
  const b = {
    ...best,
    id: 'b',
    pickupWalk: { meters: 200, seconds: 160 },
    dropoffWalk: { meters: 300, seconds: 240 },
  };
  expect(sortTripResults([a, b], 'best', requested)).toEqual([b, a]);
  expect(sortTripResults([b, a], 'closest', requested)).toEqual([a, b]);
});

it('keeps tier and pickup offset first, then favors measured access over a straight-line shortcut', () => {
  const fallback = {
    ...best,
    id: 'fallback',
    nearestPickup: { distanceKm: 0.01 },
    dropoffAccessDistanceKm: 0.02,
  };
  const routed = {
    ...fallback,
    id: 'routed',
    pickupWalk: { meters: 300, seconds: 240 },
    dropoffWalk: { meters: 600, seconds: 480 },
  };
  const earlier = { ...fallback, id: 'earlier', departureAt: requested.toISOString() };
  const atStops = {
    ...fallback,
    id: 'atStops',
    nearestPickup: { distanceKm: 0 },
    dropoffAccessDistanceKm: 0,
  };
  expect(
    sortTripResults([fallback, routed, earlier, atStops, nearestTime], 'best', requested),
  ).toEqual([earlier, atStops, routed, fallback, nearestTime]);
  expect(sortTripResults([fallback, routed], 'closest', requested)).toEqual([routed, fallback]);
});
