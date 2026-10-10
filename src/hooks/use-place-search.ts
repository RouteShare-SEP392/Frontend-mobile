import { useLazyQuery } from '@apollo/client/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { PLACE_DETAIL, SEARCH_PLACES } from '@/graphql/queries/geocoding.queries';
import { MapLocation } from '@/constants/map-locations';

export interface PlaceSuggestion extends MapLocation {
  placeId: string;
  shortLabel?: string;
  city?: string;
  district?: string;
}

export const MIN_PLACE_QUERY_LENGTH = 3;

export function usePlaceSearch(debounceMs = 400) {
  const [query, setQueryState] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestIdRef = useRef(0);
  const detailIdRef = useRef(0);
  const setQuery = useCallback((value: string) => {
    requestIdRef.current += 1;
    detailIdRef.current += 1;
    setQueryState(value);
    setSuggestions([]);
    setResolvingId(null);
    setErrorMessage(null);
    setLoading(false);
  }, []);

  const [searchPlaces] = useLazyQuery<any>(SEARCH_PLACES, {
    fetchPolicy: 'network-only',
  });

  const [fetchPlaceDetail] = useLazyQuery<any>(PLACE_DETAIL, {
    fetchPolicy: 'cache-first',
  });

  const runSearch = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (trimmed.length < MIN_PLACE_QUERY_LENGTH) {
        setSuggestions([]);
        setLoading(false);
        setErrorMessage(null);
        return;
      }

      const requestId = ++requestIdRef.current;
      setLoading(true);
      setErrorMessage(null);

      try {
        const { data } = await searchPlaces({ variables: { query: trimmed, limit: 8 } });
        if (requestId !== requestIdRef.current) return;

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
        if (requestId !== requestIdRef.current) return;
        setSuggestions([]);
        setErrorMessage('Không thể tìm địa chỉ. Kiểm tra kết nối mạng hoặc thử lại.');
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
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

  const resolvePlace = useCallback(
    async (place: PlaceSuggestion): Promise<MapLocation | null> => {
      const detailId = ++detailIdRef.current;
      if (typeof place.latitude === 'number' && typeof place.longitude === 'number') {
        return {
          label: place.label,
          latitude: place.latitude,
          longitude: place.longitude,
        };
      }

      setResolvingId(place.placeId);
      setErrorMessage(null);
      try {
        const { data } = await fetchPlaceDetail({ variables: { placeId: place.placeId } });
        if (detailId !== detailIdRef.current) return null;
        const detail = data?.placeDetail;
        if (detail && typeof detail.latitude === 'number' && typeof detail.longitude === 'number') {
          return {
            label: detail.shortLabel || detail.label || place.label,
            latitude: detail.latitude,
            longitude: detail.longitude,
          };
        }
        setErrorMessage('Không thể lấy tọa độ của địa chỉ này.');
        return null;
      } catch {
        if (detailId !== detailIdRef.current) return null;
        setErrorMessage('Không thể lấy tọa độ của địa chỉ này.');
        return null;
      } finally {
        if (detailId === detailIdRef.current) setResolvingId(null);
      }
    },
    [fetchPlaceDetail],
  );

  const clearSuggestions = useCallback(() => {
    requestIdRef.current += 1;
    detailIdRef.current += 1;
    setSuggestions([]);
    setQuery('');
    setErrorMessage(null);
    setLoading(false);
  }, [setQuery]);

  return {
    query,
    setQuery,
    suggestions,
    loading,
    resolvingId,
    errorMessage,
    resolvePlace,
    clearSuggestions,
  };
}
