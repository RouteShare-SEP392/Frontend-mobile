import { useTripSearchStore } from '@/stores/use-search-store';
import { useRouteLocationPicker, type LocationPickerBindings } from './use-route-location-picker';
export type {
  LocationTarget,
  LocationOptionIcon,
  LocationPickerRow,
} from './use-route-location-picker';

/** Compatibility adapter: search owns its store; publishing injects its own callbacks. */
export function useLocationSearch(bindings?: LocationPickerBindings) {
  const onChangeOrigin = useTripSearchStore((state) => state.setOrigin);
  const onChangeDestination = useTripSearchStore((state) => state.setDestination);
  const originLabel = useTripSearchStore((state) => state.origin?.label);
  const destinationLabel = useTripSearchStore((state) => state.destination?.label);
  const recentSearches = useTripSearchStore((state) => state.recentSearches);
  return useRouteLocationPicker(
    bindings ?? {
      onChangeOrigin,
      onChangeDestination,
      originLabel,
      destinationLabel,
      recentSearches,
    },
  );
}
