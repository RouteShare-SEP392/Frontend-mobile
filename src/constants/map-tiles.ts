export const MAPBOX_STYLE_ID = 'mapbox/streets-v12';

export function getMapboxAccessToken(): string {
  return process.env.EXPO_PUBLIC_MAPBOX_TOKEN || process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN || '';
}

export function getMapboxTileUrlTemplate(): string {
  const token = getMapboxAccessToken();

  return `https://api.mapbox.com/styles/v1/${MAPBOX_STYLE_ID}/tiles/512/{z}/{x}/{y}@2x?access_token=${token}`;
}

export const MAPBOX_STYLE_URL = `mapbox://styles/${MAPBOX_STYLE_ID}`;

export const MAP_TILE = {
  maximumZ: 22,
  maximumNativeZ: 22,
  tileSize: 512,
  flipY: false,
} as const;

/** Hide native Google/Apple tiles — show Mapbox raster tiles only */
export const MAP_VIEW_BASE_PROPS = {
  mapType: 'none' as const,
  loadingEnabled: true,
};
