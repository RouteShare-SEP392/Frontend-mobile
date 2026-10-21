import { renderHook, act } from '@testing-library/react-native';
import { useGoongMapPicker } from '../hooks/use-goong-map-picker';
const mockReverse = jest.fn();
const mockPermission = jest.fn();
const mockPosition = jest.fn();
jest.mock('@apollo/client/react', () => ({ useLazyQuery: () => [mockReverse] }));
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: (...args: unknown[]) => mockPermission(...args),
  getCurrentPositionAsync: (...args: unknown[]) => mockPosition(...args),
  Accuracy: { Balanced: 3 },
}));
const a = { label: 'Điểm A', latitude: 10.8, longitude: 106.7 };
const b = { label: 'Điểm B', latitude: 10.9, longitude: 106.8 };
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});
afterEach(() => jest.useRealTimers());
it('ignores old reverse-geocode responses and only exposes the newest pin', async () => {
  let resolveA!: (value: unknown) => void;
  mockReverse
    .mockReturnValueOnce(
      new Promise((r) => {
        resolveA = r;
      }),
    )
    .mockResolvedValueOnce({ data: { reverseGeocode: b } });
  const { result } = await renderHook(() => useGoongMapPicker());
  await act(async () => result.current.selectPoint(a));
  await act(async () => jest.advanceTimersByTime(350));
  await act(async () => result.current.selectPoint(b));
  await act(async () => jest.advanceTimersByTime(350));
  await act(async () => resolveA({ data: { reverseGeocode: a } }));
  expect(result.current.pin).toEqual(b);
  expect(result.current.resolving).toBe(false);
});
it('asks for GPS only when requested and keeps manual picking available after denial', async () => {
  mockPermission.mockResolvedValue({ status: 'denied' });
  const { result } = await renderHook(() => useGoongMapPicker(a));
  expect(mockPermission).not.toHaveBeenCalled();
  await act(async () => result.current.locateMe());
  expect(mockPosition).not.toHaveBeenCalled();
  expect(result.current.pin).toBeNull();
  expect(result.current.locationError).toMatch(/quyền|vị trí/);
});
it('moves the camera to GPS without selecting a point', async () => {
  mockPermission.mockResolvedValue({ status: 'granted' });
  mockPosition.mockResolvedValue({ coords: { latitude: b.latitude, longitude: b.longitude } });
  mockReverse.mockResolvedValue({ data: { reverseGeocode: b } });
  const { result } = await renderHook(() => useGoongMapPicker(a));
  expect(mockPosition).not.toHaveBeenCalled();
  await act(async () => result.current.locateMe());
  expect(result.current.cameraRequest?.center).toEqual({
    latitude: b.latitude,
    longitude: b.longitude,
  });
  await act(async () => jest.advanceTimersByTime(350));
  expect(result.current.pin).toBeNull();
  expect(mockReverse).not.toHaveBeenCalled();
});

it('positions the camera from the location button without selecting or reverse geocoding', async () => {
  mockReverse.mockResolvedValue({ data: { reverseGeocode: b } });
  const { result } = await renderHook(() => useGoongMapPicker(a));
  await act(async () => result.current.locateAt(b));
  await act(async () => jest.advanceTimersByTime(350));
  expect(result.current.pin).toBeNull();
  expect(mockReverse).not.toHaveBeenCalled();
  expect(mockPermission).not.toHaveBeenCalled();
  expect(mockPosition).not.toHaveBeenCalled();
});

it('resolves only the explicitly confirmed live coordinate and keeps the existing draft unchanged', async () => {
  mockReverse.mockResolvedValue({
    data: { reverseGeocode: { label: 'Vị trí mới', shortLabel: 'Vị trí mới' } },
  });
  const { result } = await renderHook(() => useGoongMapPicker(a));
  let selected: unknown;
  await act(async () => {
    selected = await result.current.resolveForConfirmation(b);
  });
  expect(selected).toEqual({ latitude: b.latitude, longitude: b.longitude, label: 'Vị trí mới' });
  expect(result.current.pin).toBeNull();
  expect(mockReverse).toHaveBeenCalledTimes(1);
});

it('does not resolve or select the camera center when panning or zooming', async () => {
  const { result } = await renderHook(() => useGoongMapPicker(a));
  await act(async () => result.current.onCameraMove());
  await act(async () => result.current.onCameraIdle({ center: b, zoom: 14 }));
  await act(async () => jest.advanceTimersByTime(500));
  expect(mockReverse).not.toHaveBeenCalled();
  expect(result.current.pin).toBeNull();
  expect(result.current.resolving).toBe(false);
});

it('keeps the selected point and its pending address lookup while the camera moves', async () => {
  mockReverse.mockResolvedValue({ data: { reverseGeocode: b } });
  const { result } = await renderHook(() => useGoongMapPicker(a));
  await act(async () => result.current.selectPoint(b));
  await act(async () => result.current.onCameraMove());
  await act(async () => result.current.onCameraIdle({ center: a, zoom: 16 }));
  await act(async () => jest.advanceTimersByTime(350));
  expect(result.current.pin).toEqual(b);
  expect(mockReverse).toHaveBeenCalledTimes(1);
});
