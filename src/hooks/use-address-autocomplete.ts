import { useEffect, useRef, useState } from 'react';
import { geocodeAddress, type GeocodeBias, type GeocodeResult } from '@/lib/mapbox';

const DEBOUNCE_MS = 400;

/** Debounced Mapbox address/POI search, optionally biased to a detected city. */
export function useAddressAutocomplete(bias?: GeocodeBias | null) {
  const [query, setQueryState] = useState('');
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  // Clearing on an empty query is state derived directly from the new value,
  // not a sync with an external system — handle it here, not in an effect.
  const setQuery = (value: string) => {
    setQueryState(value);
    if (!value.trim()) {
      requestIdRef.current += 1; // invalidate any in-flight request
      setResults([]);
      setLoading(false);
      setErrorMessage(null);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const requestId = ++requestIdRef.current;

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setErrorMessage(null);

      const result = await geocodeAddress(trimmed, bias ?? undefined);
      // Ignore stale responses from a since-superseded keystroke.
      if (requestId !== requestIdRef.current) return;

      setLoading(false);
      if (result.ok) {
        setResults(result.results);
      } else {
        setResults([]);
        setErrorMessage(result.error);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [query, bias]);

  return { query, setQuery, results, loading, errorMessage, clearResults: () => setResults([]) };
}
