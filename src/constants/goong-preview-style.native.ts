import type { StyleSpecification } from '@maplibre/maplibre-react-native';

import { getMapboxAccessToken } from '@/constants/mapbox-access-token';
import { getGoongMaptilesKey, getGoongStyleUrl } from '@/constants/map-tiles.native';

/**
 * Lightweight raster basemap for route preview (search results).
 * Vector Goong style has 100+ layers and is slow on emulator; raster loads ~3–5x faster.
 */
export function getRoutePreviewMapStyle(): StyleSpecification | string {
  const mapboxToken = getMapboxAccessToken();
  if (mapboxToken) {
    return {
      version: 8,
      name: 'route-preview-raster',
      sources: {
        basemap: {
          type: 'raster',
          tiles: [
            `https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/256/{z}/{x}/{y}@2x?access_token=${mapboxToken}`,
          ],
          tileSize: 512,
          maxzoom: 16,
        },
      },
      layers: [
        {
          id: 'basemap',
          type: 'raster',
          source: 'basemap',
        },
      ],
    };
  }

  if (getGoongMaptilesKey()) {
    return getGoongStyleUrl();
  }

  return {
    version: 8,
    name: 'route-preview-fallback',
    sources: {},
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': '#e5e7eb' },
      },
    ],
  };
}
