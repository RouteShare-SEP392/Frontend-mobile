import React from 'react';
import { UrlTile } from 'react-native-maps';
import { getMapboxTileUrlTemplate, MAP_TILE } from '@/constants/map-tiles';

/** Mapbox Streets raster tiles for react-native-maps (Expo Go compatible) */
export function MapboxTileLayer() {
  return (
    <UrlTile
      urlTemplate={getMapboxTileUrlTemplate()}
      maximumZ={MAP_TILE.maximumZ}
      maximumNativeZ={MAP_TILE.maximumNativeZ}
      tileSize={MAP_TILE.tileSize}
      flipY={MAP_TILE.flipY}
      zIndex={-1}
      shouldReplaceMapContent
    />
  );
}
