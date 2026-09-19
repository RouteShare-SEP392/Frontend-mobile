import { ENV } from '@/config/env';
import type { GeoAddress } from '@/types/trip';

const GEOCODING_BASE_URL = 'https://api.mapbox.com/geocoding/v5/mapbox.places';

export interface GeocodeResult extends GeoAddress {
  id: string;
}

export interface GeocodeBias {
  /** Re-ranks results by distance from this point (does not exclude far matches). */
  proximity?: { longitude: number; latitude: number };
  /** Restricts results to this [minLon, minLat, maxLon, maxLat] box. */
  bbox?: [number, number, number, number];
}

type GeocodeApiResult = { ok: true; results: GeocodeResult[] } | { ok: false; error: string };

/**
 * Address/POI search (streets, landmarks like "viện bảo tàng", places) — backs
 * every address autocomplete field. `types` includes `poi` so named venues
 * match, not just addresses.
 */
export async function geocodeAddress(query: string, bias?: GeocodeBias): Promise<GeocodeApiResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { ok: true, results: [] };
  }

  try {
    let url =
      `${GEOCODING_BASE_URL}/${encodeURIComponent(trimmed)}.json` +
      `?access_token=${ENV.MAPBOX_ACCESS_TOKEN}&autocomplete=true&limit=8&language=vi&country=vn` +
      `&types=poi,address,place,locality,neighborhood`;

    if (bias?.proximity) {
      url += `&proximity=${bias.proximity.longitude},${bias.proximity.latitude}`;
    }
    if (bias?.bbox) {
      url += `&bbox=${bias.bbox.join(',')}`;
    }

    const response = await fetch(url);
    if (!response.ok) {
      return { ok: false, error: 'Không thể tìm kiếm địa chỉ lúc này. Vui lòng thử lại.' };
    }
    const data = await response.json();
    const results: GeocodeResult[] = (data?.features ?? []).map((feature: any) => ({
      id: feature.id,
      label: feature.place_name,
      longitude: feature.center[0],
      latitude: feature.center[1],
    }));
    return { ok: true, results };
  } catch {
    return {
      ok: false,
      error: 'Không thể kết nối tới dịch vụ bản đồ. Vui lòng kiểm tra kết nối mạng.',
    };
  }
}

export interface CityLookupResult {
  city: string;
  /** [minLon, minLat, maxLon, maxLat] — falls back to a ~25km box if Mapbox omits it. */
  bbox: [number, number, number, number];
}

type CityLookupApiResult = { ok: true; city: CityLookupResult } | { ok: false; error: string };

function fallbackBbox(longitude: number, latitude: number): [number, number, number, number] {
  const DEG_PAD = 0.22; // ~25km at VN latitudes
  return [longitude - DEG_PAD, latitude - DEG_PAD, longitude + DEG_PAD, latitude + DEG_PAD];
}

/** Reverse-geocodes a GPS point to its city, for scoping subsequent address search to that area. */
export async function reverseGeocodeCity(
  longitude: number,
  latitude: number,
): Promise<CityLookupApiResult> {
  try {
    const url =
      `${GEOCODING_BASE_URL}/${longitude},${latitude}.json` +
      `?access_token=${ENV.MAPBOX_ACCESS_TOKEN}&types=place&language=vi`;
    const response = await fetch(url);
    if (!response.ok) {
      return { ok: false, error: 'Không thể xác định thành phố hiện tại.' };
    }
    const data = await response.json();
    const feature = data?.features?.[0];
    if (!feature) {
      return { ok: false, error: 'Không xác định được thành phố hiện tại.' };
    }
    return {
      ok: true,
      city: {
        city: feature.text ?? feature.place_name,
        bbox: feature.bbox ?? fallbackBbox(longitude, latitude),
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Không thể kết nối tới dịch vụ bản đồ. Vui lòng kiểm tra kết nối mạng.',
    };
  }
}
