import { useEffect, useRef, useState } from 'react';
import { useLazyQuery } from '@apollo/client/react';
import { SEARCH_PLACES_QUERY } from '@/graphql/queries/maps.queries';
import type { GeoAddress } from '@/types/trip';

const DEBOUNCE_MS = 400;

export interface GeocodeResult extends GeoAddress {
  id: string;
}

export interface GeocodeBias {
  proximity?: { longitude: number; latitude: number };
  bbox?: [number, number, number, number];
}

interface PlaceItem {
  placeId: string;
  label: string;
  shortLabel: string;
  latitude: number;
  longitude: number;
  city?: string;
  district?: string;
}

interface SearchPlacesData {
  searchPlaces: PlaceItem[];
}

/** Debounced Goong Places address/POI search via Backend GraphQL */
export function useAddressAutocomplete(_bias?: GeocodeBias | null) {
  const [query, setQueryState] = useState('');
  const [fetchedResults, setFetchedResults] = useState<GeocodeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const [searchPlaces] = useLazyQuery<SearchPlacesData>(SEARCH_PLACES_QUERY, {
    fetchPolicy: 'network-only',
  });

  const setQuery = (value: string) => {
    setQueryState(value);
    if (!value.trim() || value.trim().length < 2) {
      requestIdRef.current += 1;
      setFetchedResults([]);
      setLoading(false);
      setErrorMessage(null);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) return;

    const requestId = ++requestIdRef.current;

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setErrorMessage(null);

      try {
        const { data } = await searchPlaces({
          variables: { query: trimmed, limit: 6 },
        });

        if (requestId !== requestIdRef.current) return;

        setLoading(false);
        if (data?.searchPlaces) {
          const mapped: GeocodeResult[] = data.searchPlaces.map((p) => ({
            id: p.placeId,
            label: p.label,
            latitude: p.latitude,
            longitude: p.longitude,
          }));
          setFetchedResults(mapped);
        } else {
          setFetchedResults([]);
        }
      } catch (err: any) {
        if (requestId !== requestIdRef.current) return;
        setLoading(false);
        setFetchedResults([]);
        setErrorMessage(err?.message || 'Không thể tìm kiếm địa chỉ lúc này.');
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [query, searchPlaces]);

  const results = query.trim().length < 2 ? [] : fetchedResults;

  return {
    query,
    setQuery,
    results,
    loading,
    errorMessage,
    clearResults: () => setFetchedResults([]),
  };
}
