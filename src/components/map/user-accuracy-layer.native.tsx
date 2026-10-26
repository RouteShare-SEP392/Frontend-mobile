import React from 'react';
import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';
import type { FeatureCollection, Polygon } from 'geojson';
import type { GoongMapMarker } from './goong-map.types';
import { mapColors } from '@/theme/colors';
export function UserAccuracyLayer({ markers }: { markers: GoongMapMarker[] }) {
  const features: FeatureCollection<Polygon> = {
    type: 'FeatureCollection',
    features: markers
      .filter(
        (m) =>
          m.variant === 'user' &&
          m.accuracyMeters != null &&
          Number.isFinite(m.accuracyMeters) &&
          m.accuracyMeters > 0 &&
          m.accuracyMeters <= 10000 &&
          Math.abs(m.latitude) < 85,
      )
      .map((m) => {
        const angular = m.accuracyMeters! / 6371000,
          lat = (m.latitude * Math.PI) / 180,
          lng = (m.longitude * Math.PI) / 180;
        const coordinates = Array.from({ length: 49 }, (_, i) => {
          const bearing = (i / 48) * 2 * Math.PI;
          const y = Math.asin(
            Math.sin(lat) * Math.cos(angular) +
              Math.cos(lat) * Math.sin(angular) * Math.cos(bearing),
          );
          const x =
            lng +
            Math.atan2(
              Math.sin(bearing) * Math.sin(angular) * Math.cos(lat),
              Math.cos(angular) - Math.sin(lat) * Math.sin(y),
            );
          return [(x * 180) / Math.PI, (y * 180) / Math.PI];
        });
        return {
          type: 'Feature',
          properties: {},
          geometry: { type: 'Polygon', coordinates: [coordinates] },
        };
      }),
  };
  if (!features.features.length) return null;
  return (
    <GeoJSONSource id="active-user-accuracy" data={features}>
      <Layer
        id="active-user-accuracy-fill"
        type="fill"
        paint={{ 'fill-color': mapColors.user, 'fill-opacity': 0.1 }}
      />
      <Layer
        id="active-user-accuracy-edge"
        type="line"
        paint={{ 'line-color': mapColors.user, 'line-opacity': 0.25, 'line-width': 1 }}
      />
    </GeoJSONSource>
  );
}
