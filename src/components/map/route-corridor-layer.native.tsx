import { colors } from '@/theme/colors';
import React from 'react';
import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';
import type { Feature, Polygon, MultiPolygon, LineString } from 'geojson';
import type { GoongCoordinate } from './goong-map.types';
export function RouteCorridorLayer({
  area,
  line,
}: {
  area: Feature<Polygon | MultiPolygon>;
  line?: GoongCoordinate[];
}) {
  const link: Feature<LineString> | null =
    line?.length === 2
      ? {
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: line.map((p) => [p.longitude, p.latitude]) },
        }
      : null;
  return (
    <>
      <GeoJSONSource id="waypoint-allowed-area" data={area}>
        <Layer
          id="waypoint-allowed-fill"
          type="fill"
          paint={{ 'fill-color': colors.primary, 'fill-opacity': 0.12 }}
        />
        <Layer
          id="waypoint-allowed-edge"
          type="line"
          paint={{ 'line-color': colors.primary, 'line-width': 1, 'line-opacity': 0.4 }}
        />
      </GeoJSONSource>
      {link && (
        <GeoJSONSource id="waypoint-distance" data={link}>
          <Layer
            id="waypoint-distance-line"
            type="line"
            paint={{
              'line-color': colors.textSecondary,
              'line-width': 2,
              'line-dasharray': [3, 2],
            }}
          />
        </GeoJSONSource>
      )}
    </>
  );
}
