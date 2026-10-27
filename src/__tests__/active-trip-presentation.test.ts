import { buildActiveTripMarkers, activeTripCamera } from '@/lib/active-trip-markers';
import { groupMilestones, currentVehiclePosition } from '@/lib/active-trip-presentation';
const at = '2026-10-23T03:00:00Z';
it('groups same occurrence, orders dropoff before pickup and preserves loop visits', () => {
  const point = { latitude: 10, longitude: 106, label: 'A', routeMeters: 100 };
  const groups = groupMilestones([
    { ...point, id: 'p', type: 'PICKUP' },
    { ...point, id: 'd', type: 'DROPOFF' },
    { ...point, id: 'loop', type: 'PICKUP', routeMeters: 1000 },
  ]);
  expect(groups).toHaveLength(2);
  expect(groups[0].items.map((m) => m.id)).toEqual(['d', 'p']);
});
it('hides a stale vehicle marker locally even while network refresh is failing', () => {
  const position = { latitude: 10, longitude: 106, sampledAt: at, accuracyMeters: 10 };
  expect(currentVehiclePosition(position, 30, Date.parse(at) + 31000)).toBeNull();
  expect(currentVehiclePosition(position, 30, Date.parse(at) + 1000)).toEqual(position);
});

const gps = { latitude: 10, longitude: 106, sampledAt: at, accuracyMeters: 10, bearing: 90 };
const markerView = {
  role: 'PASSENGER' as const,
  gpsMaxAgeSeconds: 30,
  position: gps,
  milestones: [
    {
      id: 'pickup',
      type: 'PICKUP',
      label: 'Điểm đón',
      latitude: 10,
      longitude: 106,
      routeMeters: 0,
    },
  ],
};
it('preserves distinct passenger, pickup and car roles at the same coordinates', () => {
  const markers = buildActiveTripMarkers(markerView, gps, Date.parse(at));
  expect(markers.map((m) => m.variant).sort()).toEqual(['navigation', 'pin', 'user']);
  expect(new Set(markers.map((m) => m.id)).size).toBe(3);
  expect(markers.every((m) => m.latitude === 10 && m.longitude === 106)).toBe(true);
});
it('never substitutes passenger GPS for a stale vehicle and frames the fixed pickup', () => {
  const markers = buildActiveTripMarkers(markerView, gps, Date.parse(at) + 31000);
  expect(markers.some((m) => m.variant === 'navigation')).toBe(false);
  const camera = activeTripCamera(
    { ...markerView, position: { ...gps, longitude: 106.02 } },
    gps,
    Date.parse(at),
  );
  expect(camera!.bounds![0]).toBeLessThanOrEqual(106);
  expect(camera!.bounds![2]).toBeGreaterThanOrEqual(106.02);
});

it('shows driver GPS as one navigation arrow without a duplicate', () => {
  const local = { ...gps, longitude: 106.01 };
  const markers = buildActiveTripMarkers({ ...markerView, role: 'DRIVER' }, local, Date.parse(at));
  expect(markers.filter((m) => m.variant === 'navigation')).toHaveLength(1);
  const own = markers.filter((m) => m.variant === 'navigation');
  expect(own).toHaveLength(1);
  expect(own[0].longitude).toBe(local.longitude);
});

it('uses only vehicle tracking after server BOARD without inferring it from proximity', () => {
  const markers = buildActiveTripMarkers(
    { ...markerView, boardedAt: at, milestones: [] },
    gps,
    Date.parse(at),
  );
  expect(markers.map((m) => m.variant)).toEqual(['navigation']);
});

it('hides the pickup pin after BOARD and renders the driver destination in red', () => {
  const pickup = markerView.milestones[0];
  const end = { ...pickup, id: 'end', type: 'DESTINATION' };
  const boarded = buildActiveTripMarkers(
    { ...markerView, boardedAt: at, milestones: [pickup] },
    gps,
    Date.parse(at),
  );
  expect(boarded.some((m) => m.id === 'pickup' || m.variant === 'user')).toBe(false);
  const destination = buildActiveTripMarkers(
    { ...markerView, role: 'DRIVER', milestones: [end] },
    gps,
    Date.parse(at),
  ).find((m) => m.id === 'end');
  expect(destination?.color).toBe('#ef4444');
});
