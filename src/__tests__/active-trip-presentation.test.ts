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
