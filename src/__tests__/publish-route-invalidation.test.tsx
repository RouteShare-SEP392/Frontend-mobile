import { renderHook, act } from '@testing-library/react-native';
import { usePublishTrip } from '../hooks/use-publish-trip';
const mockPreview = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@apollo/client/react', () => ({
  useMutation: () => [jest.fn(), { loading: false }],
  useLazyQuery: () => [mockPreview, { loading: false }],
}));
const origin = { label: 'A', latitude: 10.8, longitude: 106.7 };
const destination = { label: 'B', latitude: 10.9, longitude: 106.8 };
const route = { distanceKm: 10, durationMinutes: 20, polyline: '', points: [origin, destination] };
it('invalidates the preview on endpoint change but not price changes', async () => {
  mockPreview.mockResolvedValue({ data: { computeRoute: route } });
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
