import { act, renderHook, waitFor } from '@testing-library/react-native';
import { usePublishTrip } from '@/hooks/use-publish-trip';
const mockMutation = jest.fn(async (_options: any) => ({ data: { createTrip: { id: 'trip' } } }));
const mockQuery = jest.fn();
const mockPreview = jest.fn(async ({ variables }: any) => {
  const points = [
    variables.input.origin,
    ...variables.input.waypoints,
    variables.input.destination,
  ];
  return {
    data: {
      previewTripRoute: {
        points,
        distanceMeters: points
          .slice(1)
          .reduce(
            (total: number, p: any, i: number) =>
              total + Math.abs(p.latitude - points[i].latitude) * 10000,
            0,
          ),
        distanceKm: 10,
        durationSeconds: 1800 * (points.length - 1),
        durationMinutes: 30 * (points.length - 1),
        polyline: 'route',
        maxStopWaitMinutes: 30,
        legs: points.slice(1).map((p: any, i: number) => ({
          sequenceOrder: i,
          distanceMeters: 5000,
          durationSeconds: 1800,
          polyline: 'route',
          points: [points[i], p],
        })),
      },
    },
  };
});
const mockClient = { query: mockQuery };
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));
jest.mock('@apollo/client/react', () => ({
  useApolloClient: () => mockClient,
  useMutation: () => [mockMutation, { loading: false }],
  useLazyQuery: () => [mockPreview, { loading: false }],
  useQuery: () => ({
    data: {
      appSettings: {
        minCostPerKm: 800,
        maxCostPerKm: 2500,
        minDepartureLeadMinutes: 15,
        maxStopWaitMinutes: 30,
        maxWaypointDistanceMeters: 1000,
      },
    },
    refetch: jest.fn(async () => {}),
  }),
}));
const a = { label: 'A', latitude: 10, longitude: 106 },
  b = { label: 'B', latitude: 11, longitude: 107 },
  point = { label: 'Nghỉ', latitude: 10.5, longitude: 106.5 };
const view = {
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
  route: {
    points: [a, b],
    distanceMeters: 10000,
    distanceKm: 10,
    durationSeconds: 3600,
    durationMinutes: 60,
    polyline: 'route',
  },
};
beforeEach(() => {
  mockQuery
    .mockReset()
    .mockResolvedValue({ data: { prepareTripBaseline: view, tripBaseline: view } });
  mockPreview.mockClear();
  mockMutation.mockClear();
});
async function setup() {
  const hook = await renderHook(() =>
    usePublishTrip(
      [{ id: 'v', isActive: true, verificationStatus: 'APPROVED', seatCapacity: 4 }] as any,
      false,
    ),
  );
  await act(async () => {
    hook.result.current.setOrigin(a);
    hook.result.current.setDestination(b);
  });
  return hook;
}
it('blocks waypoint additions until the driver explicitly confirms a prepared route', async () => {
  const { result } = await setup();
  await act(async () => {
    result.current.addWaypoint(point);
  });
  expect(result.current.waypoints).toHaveLength(0);
  await act(async () => {
    await result.current.computeAndGoToStep3();
  });
  expect(result.current.currentStep).toBe(3);
  await act(async () => {
    result.current.addWaypoint(point);
  });
  expect(result.current.waypoints).toHaveLength(0);
  await act(async () => {
    await result.current.confirmBaselineAndGoToStep3();
  });
  await act(async () => {
    result.current.addWaypoint(point);
  });
  await waitFor(() => expect(result.current.waypoints).toHaveLength(1));
  expect(result.current.baseline.isConfirmed).toBe(true);
  await waitFor(() => expect(result.current.isRouteCurrent).toBe(true));
  expect(result.current.currentStep).toBe(3);
});
it('rejects outside points and keeps draft points when endpoints change', async () => {
  const { result } = await setup();
  await act(async () => {
    await result.current.computeAndGoToStep3();
  });
  await act(async () => {
    await result.current.confirmBaselineAndGoToStep3();
  });
  await act(async () => {
    result.current.addWaypoint({ ...point, longitude: 110 });
  });
  expect(result.current.waypoints).toHaveLength(0);
  await act(async () => {
    result.current.addWaypoint(point);
  });
  await waitFor(() => expect(result.current.isRouteCurrent).toBe(true));
  await act(async () => {
    result.current.setOrigin({ ...a, longitude: 105 });
  });
  expect(result.current.baseline.isConfirmed).toBe(false);
  expect(result.current.waypoints).toHaveLength(1);
  expect(result.current.currentStep).toBe(2);
});
it('sends a baseline id, recalculates schedule locally for time edits and includes rest in arrival', async () => {
  const { result } = await setup();
  await act(async () => {
    await result.current.computeAndGoToStep3();
  });
  await act(async () => {
    await result.current.confirmBaselineAndGoToStep3();
  });
  await act(async () => {
    result.current.addWaypoint(point);
  });
  await waitFor(() => expect(result.current.isRouteCurrent).toBe(true));
  const start = Date.parse(result.current.departureIso!),
    id = result.current.waypoints[0].id;
  await act(async () => {
    result.current.setWaypointDeparture(id, new Date(start + 45 * 60000).toISOString());
  });
  expect(Date.parse(result.current.schedule.estimatedArrivalIso!)).toBe(start + 75 * 60000);
  const calls = mockPreview.mock.calls.length;
  await act(async () => {
    result.current.setCostPerKm(1500);
  });
  expect(mockPreview).toHaveBeenCalledTimes(calls);
  await act(async () => {
    await result.current.handleSubmitTrip();
  });
  expect(mockMutation.mock.calls[0][0].variables.input.baselineRouteId).toBe('id');
});

it('rejects past departure before requesting the reference route', async () => {
  const { result } = await setup();
  await act(async () => {
    result.current.setDepartureDate(new Date(Date.now() - 86400000));
  });
  await act(async () => {
    await result.current.computeAndGoToStep3();
  });
  expect(mockQuery).not.toHaveBeenCalled();
  expect(result.current.submissionError).toContain('ít nhất');
});

it('returns to confirmation and retains waypoints when server reports a replaced reference', async () => {
  const { result } = await setup();
  await act(async () => {
    await result.current.computeAndGoToStep3();
  });
  await act(async () => {
    await result.current.confirmBaselineAndGoToStep3();
  });
  mockPreview.mockRejectedValueOnce({
    errors: [{ message: 'Tuyến tham chiếu đã hết hiệu lực. Vui lòng xác nhận lại tuyến.' }],
  });
  await act(async () => {
    result.current.addWaypoint(point);
  });
  await waitFor(() => expect(result.current.currentStep).toBe(2));
  expect(result.current.waypoints).toHaveLength(1);
  expect(result.current.baseline.isConfirmed).toBe(false);
});

it('rejects a nonfinite price instead of sending it to createTrip', async () => {
  const { result } = await setup();
  await act(async () => {
    await result.current.computeAndGoToStep3();
  });
  await act(async () => {
    await result.current.confirmBaselineAndGoToStep3();
  });
  await waitFor(() => expect(result.current.isRouteCurrent).toBe(true));
  await act(async () => {
    result.current.setCostPerKm(Number.NaN);
  });
  await act(async () => {
    await result.current.handleSubmitTrip();
  });
  expect(mockMutation).not.toHaveBeenCalled();
  expect(result.current.submissionError).toContain('Đơn giá');
});

it('inserts by local projection, keeps departures attached and respects manual order', async () => {
  const { result } = await setup();
  await act(async () => {
    await result.current.computeAndGoToStep3();
  });
  await act(async () => {
    await result.current.confirmBaselineAndGoToStep3();
  });
  const add = async (latitude: number) =>
    act(async () => {
      result.current.addWaypoint({ ...point, latitude, longitude: 96 + latitude });
    });
  await add(10.8);
  const id = result.current.waypoints[0].id;
  const departure = '2027-01-01T00:00:00Z';
  await act(async () => {
    result.current.setWaypointDeparture(id, departure);
  });
  await add(10.2);
  expect(result.current.waypoints[1]).toMatchObject({ id, departureIso: departure });
  expect(result.current.routeData?.points.map((p) => p.latitude)).toEqual([10, 10.2, 10.8, 11]);
  expect(mockPreview).toHaveBeenCalledTimes(2);
  await act(async () => {
    result.current.moveWaypoint(id, -1);
  });
  expect(result.current.routeData?.points.map((p) => p.latitude)).toEqual([10, 10.8, 10.2, 11]);
  await add(10.9);
  expect(result.current.waypoints.map((p) => p.location.latitude)).toEqual([10.8, 10.2, 10.9]);
  await add(10.95);
  expect(mockPreview).toHaveBeenCalledTimes(5);
  await add(10.85);
  expect(mockPreview).toHaveBeenCalledTimes(6);
  expect(result.current.routeData?.points.map((p) => p.latitude)).toEqual([
    10, 10.8, 10.2, 10.85, 10.9, 10.95, 11,
  ]);
  expect(result.current.waypoints[0]).toMatchObject({ id, departureIso: departure });
});
