export function getMapboxAccessToken(): string {
  return process.env.EXPO_PUBLIC_MAPBOX_TOKEN || process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN || '';
}

export const MAPBOX_STYLE_ID = 'mapbox/streets-v12';

export function getMapboxTileUrlTemplate(): string {
  const token = getMapboxAccessToken();

  return `https://api.mapbox.com/styles/v1/${MAPBOX_STYLE_ID}/tiles/256/{z}/{x}/{y}@2x?access_token=${token}`;
}
