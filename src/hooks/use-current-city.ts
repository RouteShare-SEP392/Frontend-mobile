import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import type { GeocodeBias } from '@/hooks/use-address-autocomplete';

interface UseCurrentCityReturn {
  cityName: string | null;
  bias: GeocodeBias | null;
  loading: boolean;
  error: string | null;
}

/**
 * Detects the device's current city via native GPS, scoping address search
 * without third-party external reverse-geocoding APIs.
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
        const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (cancelled) return;

        setLoading(false);
        const detectedCity = place?.region || place?.city || place?.subregion || 'Hồ Chí Minh';
        setCityName(detectedCity);
        setBias({ proximity: { longitude, latitude } });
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
