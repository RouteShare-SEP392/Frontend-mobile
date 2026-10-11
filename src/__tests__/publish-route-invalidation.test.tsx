import { renderHook, act } from '@testing-library/react-native';
import { usePublishTrip } from '../hooks/use-publish-trip';
const mockPreview = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@apollo/client/react', () => ({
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
it('invalidates the preview on endpoint change but not price changes', async () => {
  mockPreview.mockResolvedValue({ data: { previewTripRoute: route } });
  const { result } = await renderHook(() => usePublishTrip([], false));
  await act(async () => {
    result.current.setOrigin(origin);
    result.current.setDestination(destination);
  });
  await act(async () => result.current.computeAndGoToStep3());
  expect(result.current.routeData).not.toBeNull();
  await act(async () => result.current.setCostPerKm(1500));
  expect(result.current.routeData).not.toBeNull();
  expect(mockPreview).toHaveBeenCalledTimes(1);
  await act(async () => result.current.setDestination({ ...destination, latitude: 11 }));
  expect(result.current.routeData).toBeNull();
});

it('invalidates on adding a waypoint but not on a chosen departure time', async () => {
  mockPreview.mockClear();
  mockPreview.mockResolvedValue({ data: { previewTripRoute: route } });
  const { result } = await renderHook(() => usePublishTrip([], false));
  await act(async () => {
    result.current.setOrigin(origin);
    result.current.setDestination(destination);
  });
  await act(async () => result.current.computeAndGoToStep3());
  await act(async () =>
    result.current.addWaypoint({ label: 'Nghỉ', latitude: 10.85, longitude: 106.75 }),
  );
  expect(result.current.routeData).toBeNull();
  const id = result.current.waypoints[0].id;
  await act(async () => result.current.setWaypointDeparture(id, '2026-10-12T02:00:00Z'));
  expect(mockPreview).toHaveBeenCalledTimes(1);
});
it('discards stale route response after the route draft changes', async () => {
  let resolve!: (value: unknown) => void;
  mockPreview.mockReturnValueOnce(
    new Promise((r) => {
      resolve = r;
    }),
  );
  const { result } = await renderHook(() => usePublishTrip([], false));
  await act(async () => {
    result.current.setOrigin(origin);
    result.current.setDestination(destination);
  });
  let pending!: Promise<void>;
  await act(async () => {
    pending = result.current.computeAndGoToStep3();
  });
  await act(async () =>
    result.current.addWaypoint({ label: 'Nghỉ', latitude: 10.85, longitude: 106.75 }),
  );
  await act(async () => {
    resolve({ data: { previewTripRoute: route } });
    await pending;
  });
  expect(result.current.routeData).toBeNull();
  expect(result.current.currentStep).toBe(1);
});
