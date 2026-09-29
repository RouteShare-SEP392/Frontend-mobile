import { getMetroEmbedBaseUrl } from '@/utils/metro-host';

export const GOONG_MAP_STYLE_ID = 'goong_map_web';

export const GOONG_MAP_STYLE_BASE_URL = `https://tiles.goong.io/assets/${GOONG_MAP_STYLE_ID}.json`;

export function getGoongMaptilesKey(): string {
  return process.env.EXPO_PUBLIC_GOONG_MAPTILES_KEY ?? '';
}

/** Goong style via Metro proxy — Android emulator DNS often cannot resolve tiles.goong.io. */
export function getGoongStyleUrl(): string {
  const key = getGoongMaptilesKey();
  const query = key ? `?api_key=${key}` : '';
  return `${getMetroEmbedBaseUrl()}/goong-proxy/assets/goong_map_web.json${query}`;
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
