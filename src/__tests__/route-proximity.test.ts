import { nearestRoutePoint, parseAllowedArea, isPointInAllowedArea } from '@/lib/route-proximity';
it('measures to the line between vertices and keeps the selected point unchanged', () => {
  const point = { latitude: 10.001, longitude: 106.5 };
  const result = nearestRoutePoint(point, [
    { latitude: 10, longitude: 106 },
    { latitude: 10, longitude: 107 },
  ]);
  expect(result.distanceMeters).toBeLessThan(200);
  expect(result.point.longitude).toBeCloseTo(106.5, 2);
  expect(point.latitude).toBe(10.001);
});
it('finds the nearest segment of a bent route, not its bounding box', () => {
  const result = nearestRoutePoint({ latitude: 10.5, longitude: 106.5 }, [
    { latitude: 10, longitude: 106 },
    { latitude: 11, longitude: 106 },
    { latitude: 11, longitude: 107 },
  ]);
  expect(result.distanceMeters).toBeGreaterThan(1000);
});
it('rejects malformed geometry and accepts Polygon/MultiPolygon', () => {
  expect(() => nearestRoutePoint({ latitude: NaN, longitude: 106 }, [])).toThrow();
  expect(() => parseAllowedArea('bad')).toThrow();
  const ring = [
    [106, 10],
    [107, 10],
    [107, 11],
    [106, 10],
  ];
  for (const geometry of [
    { type: 'Polygon', coordinates: [ring] },
    { type: 'MultiPolygon', coordinates: [[ring]] },
  ])
    expect(
      parseAllowedArea(JSON.stringify({ type: 'Feature', properties: {}, geometry })).geometry.type,
    ).toBe(geometry.type);
});

it('matches the rendered area including its boundary, holes and MultiPolygon parts', () => {
  const shell = [
      [106, 10],
      [107, 10],
      [107, 11],
      [106, 11],
      [106, 10],
    ],
    hole = [
      [106.4, 10.4],
      [106.6, 10.4],
      [106.6, 10.6],
      [106.4, 10.6],
      [106.4, 10.4],
    ];
  const area = parseAllowedArea(
    JSON.stringify({
      type: 'Feature',
      properties: {},
      geometry: { type: 'MultiPolygon', coordinates: [[shell, hole]] },
    }),
  );
  expect(isPointInAllowedArea({ latitude: 10.2, longitude: 106.2 }, area)).toBe(true);
  expect(isPointInAllowedArea({ latitude: 10, longitude: 106.5 }, area)).toBe(true);
  expect(isPointInAllowedArea({ latitude: 10.5, longitude: 106.5 }, area)).toBe(false);
  expect(isPointInAllowedArea({ latitude: 12, longitude: 106.5 }, area)).toBe(false);
});
