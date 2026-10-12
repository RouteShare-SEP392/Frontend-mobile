import { act, renderHook } from '@testing-library/react-native';
import { usePublishBaseline } from '@/hooks/use-publish-baseline';
const mockQuery = jest.fn();
jest.mock('@apollo/client/react', () => ({ useApolloClient: () => ({ query: mockQuery }) }));
const point = { latitude: 10, longitude: 106 };
const view = {
  baselineRouteId: 'id',
  expiresAt: new Date(Date.now() + 86400000).toISOString(),
  maxWaypointDistanceMeters: 1000,
  allowedAreaGeoJson: '{}',
  route: {
    points: [point, { latitude: 11, longitude: 107 }],
    durationSeconds: 600,
    distanceMeters: 1000,
  },
};
beforeEach(() => mockQuery.mockReset());
it('preparation does not confirm; explicit confirmation verifies the active reference', async () => {
  mockQuery
    .mockResolvedValueOnce({ data: { prepareTripBaseline: view } })
    .mockResolvedValueOnce({ data: { tripBaseline: view } });
  const { result } = await renderHook(() => usePublishBaseline());
  await act(async () => {
    await result.current.prepare(point, { latitude: 11, longitude: 107 });
  });
  expect(result.current.isConfirmed).toBe(false);
  await act(async () => {
    await result.current.confirm();
  });
  expect(result.current.isConfirmed).toBe(true);
  await act(async () => {
    result.current.invalidate();
  });
  expect(result.current.baseline).toBeNull();
  expect(result.current.isConfirmed).toBe(false);
});
it('ignores late preparation after an endpoint was edited', async () => {
  let resolve: any;
  mockQuery.mockImplementationOnce(
    () =>
      new Promise((r) => {
        resolve = r;
      }),
  );
  const { result } = await renderHook(() => usePublishBaseline());
  let request: any;
  await act(async () => {
    request = result.current.prepare(point, point);
  });
  await act(async () => {
    result.current.invalidate();
  });
  await act(async () => {
    resolve({ data: { prepareTripBaseline: view } });
    await request;
  });
  expect(result.current.baseline).toBeNull();
  expect(result.current.isConfirmed).toBe(false);
});
it('refresh failure invalidates authority without erasing the displayed draft route', async () => {
  mockQuery
    .mockResolvedValueOnce({ data: { prepareTripBaseline: view } })
    .mockRejectedValueOnce(new Error('SQL secret'));
  const { result } = await renderHook(() => usePublishBaseline());
  await act(async () => {
    await result.current.prepare(point, point);
  });
  await act(async () => {
    await result.current.confirm();
  });
  expect(result.current.isConfirmed).toBe(false);
  expect(result.current.baseline).not.toBeNull();
  expect(result.current.error).not.toContain('SQL');
});
