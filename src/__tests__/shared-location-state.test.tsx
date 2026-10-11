import { renderHook, act } from '@testing-library/react-native';
import { useLocationSearch } from '../hooks/use-location-search';
import { useTripSearchStore } from '../stores/use-search-store';

const mockClear = jest.fn();
const mockResolve = jest.fn();
let mockSuggestions: { placeId: string; label: string; latitude: number; longitude: number }[] = [];
jest.mock('@/hooks/use-place-search', () => ({
  MIN_PLACE_QUERY_LENGTH: 3,
  usePlaceSearch: () => ({
    query: '',
    setQuery: jest.fn(),
    suggestions: mockSuggestions,
    loading: false,
    resolvingId: null,
    errorMessage: null,
    resolvePlace: mockResolve,
    clearSuggestions: mockClear,
  }),
}));
const point = { label: 'Điểm mẫu', latitude: 10.8, longitude: 106.7 };
beforeEach(() => {
  mockSuggestions = [];
  jest.clearAllMocks();
});
it('uses injected publishing callbacks without changing search filters', async () => {
  const original = useTripSearchStore.getState().origin;
  const onOrigin = jest.fn(),
    onDestination = jest.fn();
  const { result } = await renderHook(() =>
    useLocationSearch({
      onChangeOrigin: onOrigin,
      onChangeDestination: onDestination,
      recentSearches: [],
    }),
  );
  await act(async () => result.current.editOrigin());
  await act(async () => result.current.selectLocation(point));
  expect(onOrigin).toHaveBeenCalledWith(point);
  expect(result.current.editingTarget).toBe('destination');
  expect(useTripSearchStore.getState().origin).toBe(original);
  await act(async () => result.current.selectLocation(point));
  expect(onDestination).toHaveBeenCalledWith(point);
  expect(result.current.editingTarget).toBeNull();
});
it('does not apply a late PlaceDetail after the user cancels editing', async () => {
  const original = useTripSearchStore.getState().origin;
  mockSuggestions = [{ ...point, placeId: 'pending' }];
  let resolve!: (value: typeof point) => void;
  mockResolve.mockReturnValue(
    new Promise((r) => {
      resolve = r;
    }),
  );
  const onOrigin = jest.fn();
  const { result } = await renderHook(() =>
    useLocationSearch({
      onChangeOrigin: onOrigin,
      onChangeDestination: jest.fn(),
      recentSearches: [],
    }),
  );
  await act(async () => result.current.editOrigin());
  let pending!: Promise<void>;
  await act(async () => {
    pending = result.current.selectLocation(point, 'pending');
  });
  await act(async () => result.current.stopEditing());
  await act(async () => {
    resolve({ ...point, label: 'Kết quả muộn', latitude: 11 });
    await pending;
  });
  expect(onOrigin).not.toHaveBeenCalled();
  expect(useTripSearchStore.getState().origin).toBe(original);
});
