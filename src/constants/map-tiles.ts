import { getMapboxAccessToken } from './mapbox-access-token';
export { getMapboxAccessToken } from './mapbox-access-token';

export const MAPBOX_STYLE_ID = 'mapbox/streets-v12';

export const GOONG_MAP_STYLE_ID = 'goong_map_web';

export const GOONG_MAP_STYLE_BASE_URL = `https://tiles.goong.io/assets/${GOONG_MAP_STYLE_ID}.json`;

export function getMapboxTileUrlTemplate(): string {
  const token = getMapboxAccessToken();

  return `https://api.mapbox.com/styles/v1/${MAPBOX_STYLE_ID}/tiles/256/{z}/{x}/{y}@2x?access_token=${token}`;
}

/** Web builds always hit Goong CDN directly (see map-tiles.native.ts for emulator proxy). */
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
