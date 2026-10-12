import { renderHook, act } from '@testing-library/react-native';
import { usePublishLocationPicker } from '../hooks/use-publish-location-picker';
const place = { placeId: 'place', label: 'Điểm nghỉ', latitude: 10, longitude: 106 };
const mockResolve = jest.fn();
jest.mock('../hooks/use-place-search', () => ({
  MIN_PLACE_QUERY_LENGTH: 3,
  usePlaceSearch: () => ({
    query: 'Điểm',
    setQuery: jest.fn(),
    suggestions: [place],
    loading: false,
    resolvingId: null,
    errorMessage: null,
    resolvePlace: mockResolve,
    clearSuggestions: jest.fn(),
  }),
}));
const bindings = () => ({
  origin: null,
  destination: null,
  waypoints: [{ id: 'stable-id', location: place }],
  setOrigin: jest.fn(),
  setDestination: jest.fn(),
  addWaypoint: jest.fn(),
  updateWaypoint: jest.fn(),
});
it('confirms map picking against a stable waypoint id rather than list index', async () => {
  const w = bindings();
  const { result } = await renderHook(() => usePublishLocationPicker(w as never));
  await act(async () => result.current.editWaypoint('stable-id'));
  await act(async () => result.current.confirmMapLocation(place));
  expect(w.updateWaypoint).toHaveBeenCalledWith('stable-id', place);
  expect(w.setOrigin).not.toHaveBeenCalled();
  expect(w.addWaypoint).not.toHaveBeenCalled();
});
it('drops resolved place details after cancellation', async () => {
  let resolve!: (value: typeof place) => void;
  mockResolve.mockReturnValue(
    new Promise((r) => {
      resolve = r;
    }),
  );
  const w = bindings();
  const { result } = await renderHook(() => usePublishLocationPicker(w as never));
  await act(async () => result.current.addWaypointLocation());
  let pending!: Promise<void>;
  await act(async () => {
    pending = result.current.selectLocation(place, 'place');
  });
  await act(async () => result.current.stopEditing());
  await act(async () => {
    resolve(place);
    await pending;
  });
  expect(w.addWaypoint).not.toHaveBeenCalled();
});

it('does not apply a pending place result after route confirmation was revoked', async () => {
  let resolve: any;
  mockResolve.mockImplementationOnce(
    () =>
      new Promise((r) => {
        resolve = r;
      }),
  );
  const w = { ...bindings(), canAddWaypoints: true };
  const hook = await renderHook(({ binding }: any) => usePublishLocationPicker(binding), {
    initialProps: { binding: w },
  });
  await act(async () => {
    hook.result.current.addWaypointLocation();
  });
  let pending: any;
  await act(async () => {
    pending = hook.result.current.selectLocation(place, 'place');
  });
  await hook.rerender({ binding: { ...w, canAddWaypoints: false } });
  await act(async () => {
    resolve(place);
    await pending;
  });
  expect(w.addWaypoint).not.toHaveBeenCalled();
});
