import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler } from 'react-native';
import { MIN_PLACE_QUERY_LENGTH, usePlaceSearch } from './use-place-search';
import type { LocationPickerRow } from './use-route-location-picker';
import type { usePublishTrip } from './use-publish-trip';
import type { GeoAddress } from '@/types/trip';
type Bindings = Pick<
  ReturnType<typeof usePublishTrip>,
  | 'origin'
  | 'destination'
  | 'waypoints'
  | 'setOrigin'
  | 'setDestination'
  | 'addWaypoint'
  | 'updateWaypoint'
>;
type Target = 'origin' | 'destination' | 'new-waypoint' | { waypointId: string };
export function usePublishLocationPicker(bindings: Bindings) {
  const [target, setTarget] = useState<Target | null>(null);
  const [isMapOpen, setMapOpen] = useState(false);
  const version = useRef(0);
  const search = usePlaceSearch();
  const { clearSuggestions, resolvePlace, suggestions } = search;
  const stopEditing = useCallback(() => {
    version.current++;
    clearSuggestions();
    setTarget(null);
    setMapOpen(false);
  }, [clearSuggestions]);
  const start = useCallback(
    (value: Target) => {
      version.current++;
      clearSuggestions();
      setTarget(value);
    },
    [clearSuggestions],
  );
  const editOrigin = useCallback(() => start('origin'), [start]);
  const editDestination = useCallback(() => start('destination'), [start]);
  const editWaypoint = useCallback((id: string) => start({ waypointId: id }), [start]);
  const addWaypointLocation = useCallback(() => {
    if (bindings.waypoints.length < 5) start('new-waypoint');
  }, [bindings.waypoints.length, start]);
  const selectLocation = useCallback(
    async (location: GeoAddress, placeId?: string) => {
      if (!target) return;
      const selected = target,
        request = ++version.current;
      let result = location;
      if (placeId) {
        const place = suggestions.find((p) => p.placeId === placeId);
        if (!place) return;
        const resolved = await resolvePlace(place);
        if (!resolved) return;
        result = resolved;
      }
      if (
        request !== version.current ||
        !Number.isFinite(result.latitude) ||
        !Number.isFinite(result.longitude)
      )
        return;
      if (selected === 'origin') bindings.setOrigin(result);
      else if (selected === 'destination') bindings.setDestination(result);
      else if (selected === 'new-waypoint') bindings.addWaypoint(result);
      else bindings.updateWaypoint(selected.waypointId, result);
      stopEditing();
    },
    [target, bindings, suggestions, resolvePlace, stopEditing],
  );
  const rows = useMemo<LocationPickerRow[]>(
    () =>
      suggestions.map((p) => ({
        type: 'option',
        key: p.placeId,
        title: p.label,
        subtitle: p.city,
        icon: 'place',
        location: p,
        placeId: p.placeId,
      })),
    [suggestions],
  );
  const openMap = useCallback(() => {
    version.current++;
    clearSuggestions();
    setMapOpen(true);
  }, [clearSuggestions]);
  const closeMap = useCallback(() => {
    version.current++;
    setMapOpen(false);
  }, []);
  const confirmMapLocation = useCallback(
    async (location: GeoAddress) => {
      setMapOpen(false);
      await selectLocation(location);
    },
    [selectLocation],
  );
  useEffect(
    () => () => {
      version.current++;
    },
    [],
  );
  useEffect(() => {
    if (!target) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      stopEditing();
      return true;
    });
    return () => subscription.remove();
  }, [target, stopEditing]);
  const initialLocation =
    target === 'origin'
      ? bindings.origin
      : target === 'destination'
        ? bindings.destination
        : typeof target === 'object' && target
          ? bindings.waypoints.find((p) => p.id === target.waypointId)?.location
          : undefined;
  return {
    editingTarget: target,
    endpointTarget: target === 'origin' || target === 'destination' ? target : null,
    isWaypointEditing: target === 'new-waypoint' || Boolean(target && typeof target === 'object'),
    isEditing: target !== null,
    editingTitle:
      target === 'origin'
        ? 'Chọn điểm xuất phát'
        : target === 'destination'
          ? 'Chọn điểm đến'
          : 'Chọn điểm dừng nghỉ',
    initialLocation,
    query: search.query,
    setQuery: search.setQuery,
    loading: search.loading || search.resolvingId !== null,
    errorMessage: search.errorMessage,
    isTyping: search.query.trim().length >= MIN_PLACE_QUERY_LENGTH,
    isPartialQuery:
      search.query.trim().length > 0 && search.query.trim().length < MIN_PLACE_QUERY_LENGTH,
    rows,
    editOrigin,
    editDestination,
    editWaypoint,
    addWaypointLocation,
    stopEditing,
    selectLocation,
    isMapOpen,
    openMap,
    closeMap,
    confirmMapLocation,
  };
}
