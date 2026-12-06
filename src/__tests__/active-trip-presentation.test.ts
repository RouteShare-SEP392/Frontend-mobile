import { buildActiveTripMarkers, activeTripCamera } from '@/lib/active-trip-markers';
import { groupMilestones, currentVehiclePosition } from '@/lib/active-trip-presentation';
import { VehicleType } from '@/types';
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
  expect(markers.map((m) => m.variant).sort()).toEqual(['pin', 'user', 'vehicle']);
  expect(new Set(markers.map((m) => m.id)).size).toBe(3);
  expect(markers.every((m) => m.latitude === 10 && m.longitude === 106)).toBe(true);
});
it('never substitutes passenger GPS for a stale vehicle and frames the fixed pickup', () => {
  const markers = buildActiveTripMarkers(markerView, gps, Date.parse(at) + 31000);
  expect(markers.some((m) => m.variant === 'vehicle')).toBe(false);
  const camera = activeTripCamera(
    { ...markerView, position: { ...gps, longitude: 106.02 } },
    gps,
    Date.parse(at),
  );
  expect(camera!.bounds![0]).toBeLessThanOrEqual(106);
  expect(camera!.bounds![2]).toBeGreaterThanOrEqual(106.02);
});

it('passes the trip vehicle type only to the moving vehicle marker for each role', () => {
  const view = { ...markerView, vehicleType: VehicleType.MOTORBIKE };
  const passenger = buildActiveTripMarkers(view, gps, Date.parse(at));
  expect(passenger.find((m) => m.id === 'vehicle')?.vehicleType).toBe(VehicleType.MOTORBIKE);
  expect(passenger.find((m) => m.id === 'me')?.vehicleType).toBeUndefined();
  const driver = buildActiveTripMarkers({ ...view, role: 'DRIVER' }, gps, Date.parse(at));
  expect(driver.find((m) => m.id === 'me')?.vehicleType).toBe(VehicleType.MOTORBIKE);
});

it('shows driver GPS as one navigation marker without a duplicate', () => {
  const local = { ...gps, longitude: 106.01 };
  const markers = buildActiveTripMarkers({ ...markerView, role: 'DRIVER' }, local, Date.parse(at));
  expect(markers.filter((m) => m.variant === 'navigation')).toHaveLength(1);
  const own = markers.filter((m) => m.variant === 'navigation');
  expect(own).toHaveLength(1);
  expect(own[0].longitude).toBe(local.longitude);
});

it('gives driver stops distinct shapes and preserves route order for numbered rests', () => {
  const pickup = markerView.milestones[0];
  const milestones = [
    { ...pickup, id: 'rest', type: 'REST', routeMeters: 100, longitude: 106.01 },
    { ...pickup, id: 'drop', type: 'DROPOFF', routeMeters: 200, longitude: 106.02 },
    pickup,
  ];
  const markers = buildActiveTripMarkers(
    { ...markerView, role: 'DRIVER', milestones },
    null,
    Date.parse(at),
  );
  expect(markers.find((marker) => marker.id === 'rest')).toMatchObject({
    variant: 'itinerary',
    label: '1',
  });
  expect(markers.find((marker) => marker.id === 'drop')?.variant).toBe('driver-dropoff');
  expect(markers.find((marker) => marker.id === 'pickup')?.variant).toBe('driver-pickup');
});

it('uses only vehicle tracking after server BOARD without inferring it from proximity', () => {
  const markers = buildActiveTripMarkers(
    { ...markerView, boardedAt: at, milestones: [] },
    gps,
    Date.parse(at),
  );
  expect(markers.map((m) => m.variant)).toEqual(['vehicle']);
});

it('shows the passenger car, pickup and destination for the whole ride; driver destination in red', () => {
  const pickup = markerView.milestones[0];
  const end = { ...pickup, id: 'end', type: 'DESTINATION' };
  const dropoff = { ...pickup, id: 'drop', type: 'DROPOFF', latitude: 10.02, longitude: 106.02 };
  const boarded = buildActiveTripMarkers(
    { ...markerView, boardedAt: at, milestones: [pickup, dropoff] },
    gps,
    Date.parse(at),
  );
  expect(boarded.some((m) => m.variant === 'user')).toBe(false);
  expect(boarded.find((m) => m.id === 'vehicle')?.variant).toBe('vehicle');
  expect(boarded.find((m) => m.id === 'pickup')).toMatchObject({
    variant: 'pin',
    role: 'origin',
    title: 'Điểm đón của bạn',
  });
  expect(boarded.find((m) => m.id === 'drop')).toMatchObject({
    variant: 'pin',
    role: 'destination',
    color: '#ef4444',
    title: 'Điểm đến của bạn',
  });
  // The driver still drops a pickup once that passenger has boarded.
  const driverBoarded = buildActiveTripMarkers(
    { ...markerView, role: 'DRIVER', boardedAt: at, milestones: [pickup] },
    gps,
    Date.parse(at),
  );
  expect(driverBoarded.some((m) => m.id === 'pickup')).toBe(false);
  const destination = buildActiveTripMarkers(
    { ...markerView, role: 'DRIVER', milestones: [end] },
    gps,
    Date.parse(at),
  ).find((m) => m.id === 'end');
  expect(destination).toMatchObject({ variant: 'itinerary', color: '#ef4444' });
});
