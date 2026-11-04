import { MAPBOX_STYLE_ID } from './mapbox-access-token';
export {
  getMapboxAccessToken,
  getMapboxTileUrlTemplate,
  MAPBOX_STYLE_ID,
} from './mapbox-access-token';

export const GOONG_MAP_STYLE_ID = 'goong_map_web';

export const GOONG_MAP_STYLE_BASE_URL = `https://tiles.goong.io/assets/${GOONG_MAP_STYLE_ID}.json`;

/** Metro proxy is only used on native dev builds; web always hits Goong CDN directly. */
export function shouldUseGoongMetroProxy(): boolean {
  return false;
}

/** Map tiles key (Goong dashboard → Map tiles key) */
export function getGoongMaptilesKey(): string {
  return process.env.EXPO_PUBLIC_GOONG_MAPTILES_KEY ?? '';
}

export function getGoongStyleUrl(): string {
  const key = getGoongMaptilesKey();
  return key ? `${GOONG_MAP_STYLE_BASE_URL}?api_key=${key}` : GOONG_MAP_STYLE_BASE_URL;
}

export const MAPBOX_STYLE_URL = `mapbox://styles/${MAPBOX_STYLE_ID}`;

export const MAP_TILE = {
  maximumZ: 22,
  maximumNativeZ: 19,
  tileSize: 256,
  flipY: false,
} as const;

/** Hide native Google/Apple tiles — show Mapbox raster tiles only */
export const MAP_VIEW_BASE_PROPS = {
  mapType: 'none' as const,
  loadingEnabled: true,
};
