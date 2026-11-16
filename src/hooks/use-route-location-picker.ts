import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { BackHandler } from 'react-native';
import { MapLocation } from '@/constants/map-locations';
import { SAVED_PLACES } from '@/constants/saved-places';
import { MIN_PLACE_QUERY_LENGTH, usePlaceSearch } from '@/hooks/use-place-search';
import type { RecentSearch } from '@/stores/use-search-store';

export interface LocationPickerBindings {
  onChangeOrigin: (location: MapLocation) => void;
  onChangeDestination: (location: MapLocation) => void;
  originLabel?: string | null;
  destinationLabel?: string | null;
  recentSearches?: RecentSearch[];
}
const EMPTY_RECENT: RecentSearch[] = [];

export type LocationTarget = 'origin' | 'destination';

export type LocationOptionIcon = 'home' | 'work' | 'recent' | 'place';

export type LocationPickerRow =
  | { type: 'header'; key: string; title: string }
  | {
      type: 'option';
      key: string;
      title: string;
      subtitle?: string;
      icon: LocationOptionIcon;
      location: MapLocation;
      placeId?: string;
    };

const MAX_RECENT_PLACES = 5;

function locationKey(location: MapLocation): string {
  return `${location.latitude},${location.longitude}`;
}

/**
 * Inline origin/destination editing on the search screen (Grab-style):
 * tapping a field turns it into an input and swaps the rest of the form for
 * suggestions. Picking the origin moves focus to the destination; picking the
 * destination closes editing.
 */
export function useRouteLocationPicker({
  onChangeOrigin: setOrigin,
  onChangeDestination: setDestination,
  originLabel,
  destinationLabel,
  recentSearches = EMPTY_RECENT,
}: LocationPickerBindings) {
  const selectionVersion = useRef(0);
  const [editingTarget, setEditingTarget] = useState<LocationTarget | null>(null);
  const [isMapOpen, setMapOpen] = useState(false);
  const {
    query,
    setQuery,
    suggestions,
    loading,
    resolvingId,
    errorMessage,
    resolvePlace,
    clearSuggestions,
  } = usePlaceSearch();

  const isEditing = editingTarget !== null;
  const trimmedQuery = query.trim();
  const isTyping = trimmedQuery.length >= MIN_PLACE_QUERY_LENGTH;
  const isPartialQuery = trimmedQuery.length > 0 && trimmedQuery.length < MIN_PLACE_QUERY_LENGTH;

  const rows = useMemo<LocationPickerRow[]>(() => {
    if (!isEditing) return [];

    if (isTyping) {
      return suggestions.map((place) => ({
        type: 'option',
        key: place.placeId,
        placeId: place.placeId,
        title: place.label,
        subtitle: [place.district, place.city].filter(Boolean).join(' · ') || undefined,
        icon: 'place',
        location: { label: place.label, latitude: place.latitude, longitude: place.longitude },
      }));
    }

    const result: LocationPickerRow[] = [
      { type: 'header', key: 'saved', title: 'Địa điểm đã lưu' },
    ];
    for (const place of SAVED_PLACES) {
      result.push({
        type: 'option',
        key: `saved-${place.id}`,
        title: place.name,
        subtitle: place.location.label,
        icon: place.kind,
        location: place.location,
      });
    }

    // Unique places from recent searches, most recent first.
    const seen = new Set<string>();
    const recentPlaces: MapLocation[] = [];
    for (const recent of recentSearches) {
      for (const location of [recent.origin, recent.destination]) {
        const key = locationKey(location);
        if (!seen.has(key) && recentPlaces.length < MAX_RECENT_PLACES) {
          seen.add(key);
          recentPlaces.push(location);
        }
      }
    }
    if (recentPlaces.length > 0) {
      result.push({ type: 'header', key: 'recent', title: 'Gần đây' });
      for (const location of recentPlaces) {
        result.push({
          type: 'option',
          key: `recent-${locationKey(location)}`,
          title: location.label,
          icon: 'recent',
          location,
        });
      }
    }
    return result;
  }, [isEditing, isTyping, suggestions, recentSearches]);

  const startEditing = useCallback(
    (target: LocationTarget) => {
      selectionVersion.current += 1;
      clearSuggestions();
      const currentLabel = target === 'origin' ? originLabel : destinationLabel;
      setQuery(currentLabel ?? '');
      setEditingTarget(target);
    },
    [clearSuggestions, setQuery, originLabel, destinationLabel],
  );

  const editOrigin = useCallback(() => startEditing('origin'), [startEditing]);
  const editDestination = useCallback(() => startEditing('destination'), [startEditing]);

  const stopEditing = useCallback(() => {
    selectionVersion.current += 1;
    clearSuggestions();
    setEditingTarget(null);
  }, [clearSuggestions]);

  const selectLocation = useCallback(
    async (location: MapLocation, placeId?: string) => {
      const target = editingTarget;
      if (!target) return;
      const version = ++selectionVersion.current;
      let resolved = location;

      if (placeId) {
        const place = suggestions.find((item) => item.placeId === placeId);
        if (!place) return;
        if (place) {
          const detail = await resolvePlace(place);
          if (!detail) return;
          resolved = detail;
        }
      }

      if (
        version !== selectionVersion.current ||
        !Number.isFinite(resolved.latitude) ||
        !Number.isFinite(resolved.longitude)
      )
        return;
      clearSuggestions();
      if (target === 'origin') {
        setOrigin(resolved);
        setQuery(destinationLabel ?? '');
        setEditingTarget('destination');
      } else {
        setDestination(resolved);
        setEditingTarget(null);
      }
    },
    [
      editingTarget,
      setOrigin,
      setDestination,
      clearSuggestions,
      setQuery,
      destinationLabel,
      suggestions,
      resolvePlace,
    ],
  );

  const openMap = useCallback(() => {
    selectionVersion.current += 1;
    clearSuggestions();
    setMapOpen(true);
  }, [clearSuggestions]);
  const closeMap = useCallback(() => setMapOpen(false), []);

  const confirmMapLocation = useCallback(
    (location: MapLocation) => {
      setMapOpen(false);
      void selectLocation(location);
    },
    [selectLocation],
  );

  // Android back button leaves editing mode instead of leaving the screen.
  useEffect(() => {
    if (!isEditing) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      stopEditing();
      return true;
    });
    return () => subscription.remove();
  }, [isEditing, stopEditing]);

  return {
    editingTarget,
    isEditing,
    editingTitle: editingTarget === 'origin' ? 'Chọn điểm đón' : 'Chọn điểm đến',
    query,
    setQuery,
    loading: loading || resolvingId !== null,
    isTyping,
    isPartialQuery,
    errorMessage,
    rows,
    editOrigin,
    editDestination,
    stopEditing,
    selectLocation,
    isMapOpen,
    openMap,
    closeMap,
    confirmMapLocation,
  };
}
