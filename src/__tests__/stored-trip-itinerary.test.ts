import {
  savedBookingSegment,
  storedTripMap,
  restStopsOnSegment,
} from '@/lib/stored-trip-itinerary';
const a = {
  id: 'a',
  sequenceOrder: 0,
  stopType: 'ORIGIN',
  stopName: 'A',
  stopAddress: 'A',
  latitude: 38.5,
  longitude: -120.2,
  plannedArrivalTime: '2026-10-13T01:00:00Z',
  plannedDepartureTime: '2026-10-13T01:00:00Z',
};
const b = {
  ...a,
  id: 'b',
  sequenceOrder: 1,
  stopType: 'INTERMEDIATE_STOP',
  stopName: 'Nghỉ B',
  latitude: 40.7,
  longitude: -120.95,
  plannedArrivalTime: '2026-10-13T01:30:00Z',
  plannedDepartureTime: '2026-10-13T01:45:00Z',
};
const c = {
  ...a,
  id: 'c',
  sequenceOrder: 2,
  stopType: 'DESTINATION',
  stopName: 'C',
  latitude: 43.252,
  longitude: -126.453,
  plannedArrivalTime: '2026-10-13T02:30:00Z',
};
it('renders the saved detour and numbered intermediate markers in order', () => {
  const result = storedTripMap({
    stops: [c, b, a],
    routePolyline: '_p~iF~ps|U_ulLnnqC_mqNvxq`@',
    totalDistanceKm: 100,
    totalDurationMinutes: 90,
  });
  expect(result.route.polyline).toEqual([
    { latitude: 38.5, longitude: -120.2 },
    { latitude: 40.7, longitude: -120.95 },
    { latitude: 43.252, longitude: -126.453 },
  ]);
  expect(result.waypointMarkers).toEqual([
    expect.objectContaining({ id: 'b', variant: 'rest-dot', role: 'waypoint', latitude: 40.7 }),
  ]);
  expect(result.origin?.label).toBe('A');
  expect(result.destination?.label).toBe('C');
});
it('keeps all stored arrival/departure times and excludes rests after the passenger exits', () => {
  const later = { ...b, id: 'later', sequenceOrder: 3 };
  expect(restStopsOnSegment([later, c, b, a], 0, 2)).toEqual([b]);
  expect(restStopsOnSegment([a, b, c], 0, 1)).toEqual([]);
});
it('does not invent a direct A-B route when an older trip has no saved polyline', () => {
  const result = storedTripMap({
    stops: [a, b, c],
    routePolyline: null,
    totalDistanceKm: 100,
    totalDurationMinutes: 90,
  });
  expect(result.route.polyline).toEqual([]);
  expect(result.waypointMarkers).toHaveLength(1);
});

it('highlights only the booked interval of a saved route', () => {
  const point = (longitude: number) => ({ latitude: 10, longitude });
  const route = [point(106), point(106.01), point(106.02)];
  const segment = savedBookingSegment(route, point(106.005), point(106.015));
  expect(segment.map(({ longitude }) => longitude.toFixed(3))).toEqual([
    '106.005',
    '106.010',
    '106.015',
  ]);
  expect(savedBookingSegment(route, point(106.015), point(106.005))).toEqual([]);
});
