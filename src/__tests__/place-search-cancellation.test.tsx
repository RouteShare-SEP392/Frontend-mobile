import { renderHook, act } from '@testing-library/react-native';
import { usePlaceSearch, type PlaceSuggestion } from '../hooks/use-place-search';
const mockSearch = jest.fn().mockResolvedValue({ data: { searchPlaces: [] } });
const mockDetail = jest.fn();
jest.mock('@apollo/client/react', () => ({
  useLazyQuery: (document: { definitions: { name: { value: string } }[] }) => [
    document.definitions[0].name.value === 'PlaceDetail' ? mockDetail : mockSearch,
  ],
}));
it('clears old detail loading immediately when the user edits again', async () => {
  jest.useFakeTimers();
  let resolve!: (value: unknown) => void;
  mockDetail.mockReturnValue(
    new Promise((r) => {
      resolve = r;
    }),
  );
  const { result } = await renderHook(() => usePlaceSearch());
  let pending!: Promise<unknown>;
  await act(async () => {
    pending = result.current.resolvePlace({
      placeId: 'old',
      label: 'Old place',
    } as PlaceSuggestion);
  });
  expect(result.current.resolvingId).toBe('old');
  await act(async () => result.current.setQuery('Địa điểm khác'));
  expect(result.current.resolvingId).toBeNull();
  await act(async () => {
    resolve({ data: { placeDetail: { label: 'Old', latitude: 10, longitude: 106 } } });
    await pending;
  });
  expect(result.current.resolvingId).toBeNull();
  jest.useRealTimers();
});
