import { useLazyQuery } from '@apollo/client/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { SEARCH_PLACES } from '@/graphql/queries/geocoding.queries';
import { MapLocation } from '@/constants/map-locations';

export interface PlaceSuggestion extends MapLocation {
  placeId: string;
  shortLabel?: string;
  city?: string;
  district?: string;
}

export function usePlaceSearch(debounceMs = 400) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [searchPlaces] = useLazyQuery<any>(SEARCH_PLACES, {
    fetchPolicy: 'network-only',
  });

  const runSearch = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (trimmed.length < 2) {
        setSuggestions([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data } = await searchPlaces({ variables: { query: trimmed, limit: 8 } });
        const results: PlaceSuggestion[] =
          data?.searchPlaces?.map((p: PlaceSuggestion) => ({
            placeId: p.placeId,
            label: p.shortLabel || p.label,
            shortLabel: p.shortLabel,
            latitude: p.latitude,
            longitude: p.longitude,
            city: p.city,
            district: p.district,
          })) ?? [];
        setSuggestions(results);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    },
    [searchPlaces],
  );

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => runSearch(query), debounceMs);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query, debounceMs, runSearch]);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setQuery('');
  }, []);

  return {
    query,
    setQuery,
    suggestions,
    loading,
    clearSuggestions,
  };
}
