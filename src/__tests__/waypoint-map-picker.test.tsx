import { act, renderHook } from '@testing-library/react-native';
import { useWaypointMapPicker } from '@/hooks/use-waypoint-map-picker';
const mockIdle = jest.fn();
jest.mock('@/hooks/use-goong-map-picker', () => ({
  useGoongMapPicker: () => ({ onCameraIdle: mockIdle }),
}));
it('updates geographic feedback without network calls and validates the actual visible pin', async () => {
  const p = { latitude: 10, longitude: 106 };
  const context = {
    baselineRouteId: 'id',
    points: [p, { latitude: 10, longitude: 107 }],
    markers: [],
    maxWaypointDistanceMeters: 1000,
    allowedAreaGeoJson: JSON.stringify({
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [105, 9],
            [108, 9],
            [108, 11],
            [105, 11],
            [105, 9],
          ],
        ],
      },
    }),
  };
  const { result } = await renderHook(() => useWaypointMapPicker(context, { ...p, label: 'A' }));
  expect(result.current.inRange).toBe(true);
  await act(async () => {
    result.current.onCameraIdle({ center: { latitude: 12, longitude: 106 }, zoom: 15 });
  });
  expect(result.current.inRange).toBe(false);
  expect(mockIdle).toHaveBeenCalledTimes(1);
});
