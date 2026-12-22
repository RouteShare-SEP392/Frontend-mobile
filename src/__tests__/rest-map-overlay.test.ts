import { restMapOverlay } from '@/lib/rest-map-overlay';
import { restDotSize, routeWidth } from '@/lib/route-marker-presentation';
const route = [
  { latitude: 10, longitude: 106 },
  { latitude: 10, longitude: 106.01 },
];
const rest = {
  latitude: 10.00004,
  longitude: 106.005,
  variant: 'rest-dot' as const,
  color: 'orange',
  label: '1',
};
it('scales rest markers within the overview and detail bounds', () => {
  expect([10, 11, 18, 19].map(routeWidth)).toEqual([4, 4, 8, 8]);
  expect(restDotSize(11)).toBe(0);
  expect([10, 13, 14, 15, 16, 17, 20].map(restDotSize)).toEqual([0, 7, 8, 8, 9, 10, 11]);
});
it('aligns only nearby rest centers without moving the saved point or other markers', () => {
  const pickup = { ...rest, variant: 'pin' as const };
  const result = restMapOverlay([rest, pickup], route);
  expect(result.markers[0].latitude).toBeCloseTo(10, 6);
  expect(rest.latitude).toBe(10.00004);
  expect(result.markers[1]).toBe(pickup);
  expect(result.accessLines).toBeUndefined();
});
it('keeps a distant stop and adds an independent connector alongside passenger lines', () => {
  const far = { ...rest, latitude: 10.002 };
  const result = restMapOverlay([far], route, [route]);
  expect(result.markers[0]).toBe(far);
  expect(result.accessLines).toEqual([
    route,
    [
      far,
      expect.objectContaining({
        latitude: expect.closeTo(10, 6),
        longitude: expect.closeTo(106.005, 6),
      }),
    ],
  ]);
  expect(restMapOverlay([far], []).accessLines).toBeUndefined();
});

it('never draws a shortcut from a publication stop to the reference route', () => {
  const far = { ...rest, latitude: 10.02, hideRestConnector: true };
  expect(restMapOverlay([far], route)).toEqual({ markers: [far], accessLines: undefined });
});
