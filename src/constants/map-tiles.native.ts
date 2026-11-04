import { getMetroEmbedBaseUrl } from '@/utils/metro-host';

export { getMapboxAccessToken, getMapboxTileUrlTemplate } from './mapbox-access-token';

export const GOONG_MAP_STYLE_ID = 'goong_map_web';

export const GOONG_MAP_STYLE_BASE_URL = `https://tiles.goong.io/assets/${GOONG_MAP_STYLE_ID}.json`;

export function getGoongMaptilesKey(): string {
  return process.env.EXPO_PUBLIC_GOONG_MAPTILES_KEY ?? '';
}

/**
 * Android emulator often cannot resolve tiles.goong.io (UnknownHostException).
 * Metro proxy is slower but required for dev builds on emulator unless DNS works.
 * Set EXPO_PUBLIC_GOONG_USE_METRO_PROXY=false to try direct CDN (e.g. physical device).
 */
export function shouldUseGoongMetroProxy(): boolean {
  const development =
    typeof __DEV__ === 'boolean' ? __DEV__ : process.env.NODE_ENV !== 'production';
  if (!development) return false;
  const flag = process.env.EXPO_PUBLIC_GOONG_USE_METRO_PROXY;
  if (flag === '0' || flag === 'false') return false;
  if (flag === '1' || flag === 'true') return true;
  return true;
}

export function getGoongStyleUrl(): string {
  const key = getGoongMaptilesKey();
  const query = key ? `?api_key=${key}` : '';

  if (shouldUseGoongMetroProxy()) {
    return `${getMetroEmbedBaseUrl()}/goong-proxy/assets/goong_map_web.json${query}`;
  }

  return `${GOONG_MAP_STYLE_BASE_URL}${query}`;
}

export const MAP_TILE = {
  maximumZ: 19,
  maximumNativeZ: 19,
  tileSize: 256,
  flipY: false,
} as const;

export const MAP_VIEW_BASE_PROPS = {
  mapType: 'none' as const,
  loadingEnabled: true,
};
