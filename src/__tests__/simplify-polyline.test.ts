import { simplifyPolyline } from '../utils/simplify-polyline';

describe('simplifyPolyline', () => {
  it('should return empty array if null or empty array is provided', () => {
    expect(simplifyPolyline([])).toEqual([]);
    expect(simplifyPolyline(null as any)).toEqual([]);
  });

  it('should return original points if length is less than or equal to maxPoints', () => {
    const points = [
      { latitude: 10.0, longitude: 106.0 },
      { latitude: 10.1, longitude: 106.1 },
    ];
    expect(simplifyPolyline(points, 5)).toEqual(points);
  });

  it('should downsample points if length exceeds maxPoints and preserve start and end vertices', () => {
    const points = Array.from({ length: 250 }, (_, i) => ({
      latitude: 10.0 + i * 0.001,
      longitude: 106.0 + i * 0.001,
    }));

    const simplified = simplifyPolyline(points, 50);

    expect(simplified.length).toBeLessThanOrEqual(51);
    expect(simplified[0]).toEqual(points[0]);
    expect(simplified[simplified.length - 1]).toEqual(points[points.length - 1]);
  });

  it('keeps road turns so the line does not cut across blocks', () => {
    // L-shaped road: 150 points east, then 150 points north.
    const east = Array.from({ length: 150 }, (_, i) => ({
      latitude: 10,
      longitude: 106 + i * 0.0001,
    }));
    const corner = east[east.length - 1];
    const north = Array.from({ length: 150 }, (_, i) => ({
      latitude: 10 + (i + 1) * 0.0001,
      longitude: corner.longitude,
    }));

    const simplified = simplifyPolyline([...east, ...north], 50);

    expect(simplified).toContainEqual(corner);
  });
});
