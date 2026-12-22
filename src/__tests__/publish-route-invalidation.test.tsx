import { renderHook, act } from '@testing-library/react-native';
import { usePublishTrip } from '../hooks/use-publish-trip';
const mockPreview = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => mockClient,
  useMutation: () => [jest.fn(), { loading: false }],
  useQuery: () => ({
    data: {
      appSettings: {
        minCostPerKm: 800,
        maxCostPerKm: 2500,
        maxStopWaitMinutes: 30,
        minDepartureLeadMinutes: 15,
      },
    },
    loading: false,
    refetch: jest.fn(),
  }),
  useLazyQuery: () => [mockPreview, { loading: false }],
}));
const origin = { label: 'A', latitude: 10.8, longitude: 106.7 };
const destination = { label: 'B', latitude: 10.9, longitude: 106.8 };
const route = {
  distanceKm: 10,
  distanceMeters: 10000,
  durationSeconds: 1200,
  durationMinutes: 20,
  polyline: '',
  points: [origin, destination],
  legs: [
    {
      sequenceOrder: 0,
      distanceMeters: 10000,
      durationSeconds: 1200,
      polyline: '',
      points: [origin, destination],
    },
  ],
  maxStopWaitMinutes: 30,
};
const mockBaseline = {
  baselineRouteId: 'id',
  expiresAt: new Date(Date.now() + 86400000).toISOString(),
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
          [108, 12],
          [105, 12],
          [105, 9],
        ],
      ],
    },
  }),
  route,
};
const mockClient = {
  query: jest.fn(async () => ({
    data: { prepareTripBaseline: mockBaseline, tripBaseline: mockBaseline },
  })),
};
async function ready() {
  const hook = await renderHook(() => usePublishTrip([], false));
  await act(async () => {
    hook.result.current.setOrigin(origin);
    hook.result.current.setDestination(destination);
  });
  await act(async () => {
    await hook.result.current.computeAndGoToStep3();
  });
  await act(async () => {
    await hook.result.current.confirmBaselineAndGoToStep3();
  });
  return hook;
}
beforeEach(() => {
  mockPreview.mockReset();
  mockClient.query.mockClear();
});
it('uses baseline geometry without a provider call and clears it when endpoints change', async () => {
  const { result } = await ready();
  await act(async () => {
    result.current.setCostPerKm(1500);
  });
  expect(result.current.routeData).not.toBeNull();
  expect(mockPreview).not.toHaveBeenCalled();
  await act(async () => {
    result.current.setDestination({ ...destination, latitude: 11 });
  });
  expect(result.current.routeData).toBeNull();
  expect(result.current.baseline.isConfirmed).toBe(false);
});
it('keeps the visible route while recomputing waypoints, blocking stale route submission', async () => {
  let resolve: any;
  mockPreview.mockImplementation(
    () =>
      new Promise((r) => {
        resolve = r;
      }),
  );
  const { result } = await ready();
  await act(async () => {
    result.current.addWaypoint({ label: 'Nghỉ', latitude: 10.85, longitude: 106.75 });
  });
  expect(result.current.routeData).not.toBeNull();
  expect(result.current.isRouteCurrent).toBe(false);
  const count = mockPreview.mock.calls.length;
  await act(async () => {
    result.current.setWaypointDeparture(result.current.waypoints[0].id, '2026-10-20T01:30:00Z');
  });
  expect(mockPreview).toHaveBeenCalledTimes(count);
  await act(async () => {
    result.current.setOrigin({ ...origin, latitude: 10.7 });
  });
  await act(async () => {
    resolve({ data: { previewTripRoute: route } });
  });
  expect(result.current.routeData).toBeNull();
  expect(result.current.currentStep).toBe(2);
});
it('drops an old baseline response after endpoints are changed', async () => {
  let resolve: any;
  mockClient.query.mockImplementationOnce(
    () =>
      new Promise((r) => {
        resolve = r;
      }),
  );
  const { result } = await renderHook(() => usePublishTrip([], false));
  await act(async () => {
    result.current.setOrigin(origin);
    result.current.setDestination(destination);
  });
  let pending: any;
  await act(async () => {
    pending = result.current.computeAndGoToStep3();
  });
  await act(async () => {
    result.current.setOrigin({ ...origin, latitude: 10.7 });
  });
  await act(async () => {
    resolve({ data: { prepareTripBaseline: mockBaseline } });
    await pending;
  });
  expect(result.current.routeData).toBeNull();
  expect(result.current.currentStep).toBe(2);
});

it('routes via the new stop and ignores a late response after the stop moves', async () => {
  const { result } = await ready();
  let resolve!: (value: unknown) => void;
  mockPreview.mockReturnValueOnce(
    new Promise((r) => {
      resolve = r;
    }),
  );
  const stop = { label: 'C', latitude: 10.85, longitude: 106.75 };
  await act(async () => {
    result.current.addWaypoint(stop);
  });
  expect(mockPreview.mock.calls[0][0].variables.input.waypoints).toEqual([
    { latitude: 10.85, longitude: 106.75 },
  ]);
  const moved = { ...stop, latitude: 10.851 };
  const via = (p: typeof stop) => ({
    data: {
      previewTripRoute: {
        ...route,
        points: [origin, p, destination],
        legs: [
          { ...route.legs[0], points: [origin, p] },
          { ...route.legs[0], sequenceOrder: 1, points: [p, destination] },
        ],
      },
    },
  });
  mockPreview.mockResolvedValueOnce(via(moved));
  const id = result.current.waypoints[0].id;
  await act(async () => {
    result.current.updateWaypoint(id, moved);
  });
  await act(async () => {
    resolve(via(stop));
  });
  expect(result.current.routeData?.points).toEqual([origin, moved, destination]);
  expect(result.current.isRouteCurrent).toBe(true);
  await act(async () => {
    result.current.updateWaypoint(id, { ...moved, label: 'C2' });
  });
  expect(result.current.isRouteCurrent).toBe(true);
  await act(async () => {
    result.current.removeWaypoint(id);
  });
  expect(result.current.routeData?.points).toEqual([origin, destination]);
});
