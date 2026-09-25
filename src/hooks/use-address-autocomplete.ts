import { useEffect, useRef, useState, useCallback } from 'react';
import { useLazyQuery } from '@apollo/client/react';
import { SEARCH_PLACES_QUERY, PLACE_DETAIL_QUERY } from '@/graphql/queries/maps.queries';
import type { GeoAddress } from '@/types/trip';

const DEBOUNCE_MS = 500;
const MIN_QUERY_LENGTH = 3;

export interface GeocodeResult extends Partial<GeoAddress> {
  id: string;
  label: string;
  shortLabel?: string;
  latitude?: number;
  longitude?: number;
}

export interface GeocodeBias {
  proximity?: { longitude: number; latitude: number };
  bbox?: [number, number, number, number];
}

interface PlaceItem {
  placeId: string;
  label: string;
  shortLabel?: string;
  latitude?: number;
  longitude?: number;
  city?: string;
  district?: string;
}

interface SearchPlacesData {
  searchPlaces: PlaceItem[];
}

interface PlaceDetailData {
  placeDetail: PlaceItem;
}

/** Optimized Debounced Goong Places address/POI search with Lazy Detail resolution */
export function useAddressAutocomplete(_bias?: GeocodeBias | null) {
  const [query, setQueryState] = useState('');
  const [fetchedResults, setFetchedResults] = useState<GeocodeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const [searchPlaces] = useLazyQuery<SearchPlacesData>(SEARCH_PLACES_QUERY, {
    fetchPolicy: 'cache-first',
  });

  const [fetchPlaceDetail] = useLazyQuery<PlaceDetailData>(PLACE_DETAIL_QUERY, {
    fetchPolicy: 'cache-first',
  });

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
    if (!value.trim() || value.trim().length < MIN_QUERY_LENGTH) {
      requestIdRef.current += 1;
      setFetchedResults([]);
      setLoading(false);
      setErrorMessage(null);
    }
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < MIN_QUERY_LENGTH) return;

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
            shortLabel: p.shortLabel,
            latitude: p.latitude ?? undefined,
            longitude: p.longitude ?? undefined,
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

  /**
   * Lazily resolve coordinates for a selected place.
   * If already has lat/lng (e.g. offline territory or cache), returns immediately.
   */
  const resolveDetail = useCallback(
    async (item: GeocodeResult): Promise<GeoAddress | null> => {
      if (typeof item.latitude === 'number' && typeof item.longitude === 'number') {
        return {
          label: item.label,
          latitude: item.latitude,
          longitude: item.longitude,
        };
      }

      setResolvingId(item.id);
      try {
        const { data } = await fetchPlaceDetail({
          variables: { placeId: item.id },
        });

        const detail = data?.placeDetail;
        if (detail && typeof detail.latitude === 'number' && typeof detail.longitude === 'number') {
          return {
            label: detail.label || item.label,
            latitude: detail.latitude,
            longitude: detail.longitude,
          };
        }
        return null;
      } catch (err: any) {
        setErrorMessage('Không thể lấy tọa độ chi tiết của địa điểm này.');
        return null;
      } finally {
        setResolvingId(null);
      }
    },
    [fetchPlaceDetail],
  );

  const results = query.trim().length < MIN_QUERY_LENGTH ? [] : fetchedResults;

  return {
    query,
    setQuery,
    results,
    loading,
    resolvingId,
    errorMessage,
    resolveDetail,
    clearResults: () => setFetchedResults([]),
  };
}
