import { FPT_HCMC, STUDENT_CULTURAL_HOUSE } from '@/constants/map-locations';
import { useTripSearchStore } from '@/stores/use-search-store';
import { useMessagesStore } from '@/stores/use-messages-store';
import { useFixedSchedulesStore } from '@/stores/use-fixed-schedules-store';
import { SAVED_PLACES } from '@/constants/saved-places';
it('keeps approved route presets without seeding chats or saved places', () => {
  useTripSearchStore.getState().reset();
  expect(useTripSearchStore.getState().origin).toEqual(FPT_HCMC);
  expect(useTripSearchStore.getState().destination).toEqual(STUDENT_CULTURAL_HOUSE);
  expect(useMessagesStore.getState().conversations).toEqual([]);
  expect(useFixedSchedulesStore.getState().schedules).toHaveLength(2);
  expect(SAVED_PLACES).toEqual([]);
});
