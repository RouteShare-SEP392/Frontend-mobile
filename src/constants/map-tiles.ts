export const GOONG_MAP_STYLE_ID = 'goong_map_web';

export const GOONG_MAP_STYLE_BASE_URL = `https://tiles.goong.io/assets/${GOONG_MAP_STYLE_ID}.json`;

/** Map tiles key (Goong dashboard → Map tiles key) */
export function getGoongMaptilesKey(): string {
  return process.env.EXPO_PUBLIC_GOONG_MAPTILES_KEY ?? '';
}

export function getGoongStyleUrl(): string {
  const key = getGoongMaptilesKey();
  return key ? `${GOONG_MAP_STYLE_BASE_URL}?api_key=${key}` : GOONG_MAP_STYLE_BASE_URL;
}

export const MAP_TILE = {
  maximumZ: 19,
  maximumNativeZ: 19,
  tileSize: 256,
  flipY: false,
} as const;

/** Used when overlaying custom UrlTile on react-native-maps (dev build only). */
export const MAP_VIEW_BASE_PROPS = {
  mapType: 'none' as const,
  loadingEnabled: true,
};
