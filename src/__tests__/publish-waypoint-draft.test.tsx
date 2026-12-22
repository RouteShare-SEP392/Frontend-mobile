import { renderHook, act } from '@testing-library/react-native';
import { usePublishWaypoints } from '../hooks/use-publish-waypoints';
const location = { label: 'Điểm dừng', latitude: 10, longitude: 106 };
it('caps waypoints and keeps selected times attached to stable ids on reorder', async () => {
  const invalidate = jest.fn();
  const { result } = await renderHook(() => usePublishWaypoints(invalidate));
  for (let i = 0; i < 6; i++)
    await act(async () => {
      result.current.addWaypoint({ ...location, latitude: 10 + i / 10 });
    });
  expect(result.current.waypoints).toHaveLength(5);
  const first = result.current.waypoints[0].id;
  await act(async () => result.current.setWaypointDeparture(first, '2026-10-12T01:00:00Z'));
  await act(async () => result.current.moveWaypoint(first, 1));
  expect(result.current.waypoints[1]).toMatchObject({
    id: first,
    departureIso: '2026-10-12T01:00:00Z',
  });
  expect(invalidate).toHaveBeenCalledTimes(6);
});
it('ignores a stale update for a removed waypoint', async () => {
  const { result } = await renderHook(() => usePublishWaypoints(jest.fn()));
  await act(async () => {
    result.current.addWaypoint(location);
  });
  const id = result.current.waypoints[0].id;
  await act(async () => result.current.removeWaypoint(id));
  await act(async () => result.current.updateWaypoint(id, { ...location, label: 'Muộn' }));
  expect(result.current.waypoints).toHaveLength(0);
});
