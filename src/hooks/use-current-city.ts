import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { reverseGeocodeCity, type GeocodeBias } from '@/lib/mapbox';

interface UseCurrentCityReturn {
  cityName: string | null;
  /** Ready to pass straight into `geocodeAddress(query, bias)`. */
  bias: GeocodeBias | null;
  loading: boolean;
  error: string | null;
}

/**
 * Detects the device's current city via GPS + Mapbox reverse geocoding, so
 * address search (StepRoute/SearchTrip) can be scoped to that area instead
 * of returning unrelated matches from anywhere in Vietnam.
 */
export function useCurrentCity(): UseCurrentCityReturn {
  const [cityName, setCityName] = useState<string | null>(null);
  const [bias, setBias] = useState<GeocodeBias | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const timeoutId = setTimeout(async () => {
      setLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;

      if (status !== 'granted') {
        setLoading(false);
        setError('Chưa cấp quyền vị trí — kết quả tìm kiếm sẽ không được khoanh vùng gần bạn.');
        return;
      }

      try {
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (cancelled) return;

        const { longitude, latitude } = position.coords;
        const result = await reverseGeocodeCity(longitude, latitude);
        if (cancelled) return;

        setLoading(false);
        if (result.ok) {
          setCityName(result.city.city);
          setBias({ proximity: { longitude, latitude }, bbox: result.city.bbox });
        } else {
          setError(result.error);
        }
      } catch {
        if (cancelled) return;
        setLoading(false);
        setError('Không thể lấy vị trí hiện tại của thiết bị.');
      }
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  return { cityName, bias, loading, error };
}
