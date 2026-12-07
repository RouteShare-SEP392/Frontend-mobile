import { FPT_HCMC, STUDENT_CULTURAL_HOUSE } from '@/constants/map-locations';
import { useTripSearchStore } from '@/stores/use-search-store';
import { useMessagesStore } from '@/stores/use-messages-store';
import { useFixedSchedulesStore } from '@/stores/use-fixed-schedules-store';
import { SAVED_PLACES } from '@/constants/saved-places';
it('leaves search endpoints blank until explicitly selected and clears them on a fresh search', () => {
  expect(useTripSearchStore.getState()).toMatchObject({ origin: null, destination: null });
  const search = useTripSearchStore.getState();
  search.setOrigin(FPT_HCMC);
  search.setDestination(STUDENT_CULTURAL_HOUSE);
  search.addRecentSearch();
  const [recent] = useTripSearchStore.getState().recentSearches;
  search.reset();
  expect(useTripSearchStore.getState()).toMatchObject({ origin: null, destination: null });
  expect(useTripSearchStore.getState().recentSearches).toContain(recent);
  search.applyRecentSearch(recent);
  expect(useTripSearchStore.getState()).toMatchObject({
    origin: FPT_HCMC,
    destination: STUDENT_CULTURAL_HOUSE,
  });
  search.reset();
});

it('keeps approved route presets without seeding chats or saved places', () => {
  expect(useMessagesStore.getState().conversations).toEqual([]);
  expect(useFixedSchedulesStore.getState().schedules).toHaveLength(2);
  expect(SAVED_PLACES).toEqual([]);
});
