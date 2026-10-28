import { projectRouteToSchematic, schematicPolyline } from '@/lib/map-schematic';

describe('map-schematic', () => {
  it('projects two endpoints inside the viewport', () => {
    const pts = projectRouteToSchematic(
      [
        { latitude: 21.0, longitude: 105.8 },
        { latitude: 21.05, longitude: 105.85 },
      ],
      300,
      200,
    );
    expect(pts).toHaveLength(2);
    expect(pts[0].x).toBeGreaterThan(0);
    expect(pts[0].y).toBeGreaterThan(0);
    expect(pts[1].x).toBeLessThan(300);
    expect(schematicPolyline(pts)).toMatch(/^M /);
  });
});
