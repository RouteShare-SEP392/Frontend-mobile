import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import goongjs, { GeoJSONSource, Map, MapMouseEvent, Marker } from '@goongmaps/goong-js';

import '@goongmaps/goong-js/dist/goong-js.css';

import { GoongMapMarker } from '@/components/map/goong-map.types';
import { getGoongMaptilesKey, getGoongStyleUrl } from '@/constants/map-tiles';

interface Props {
  height?: number;
  center: { latitude: number; longitude: number };
  zoom?: number;
  markers?: GoongMapMarker[];
  polyline?: { latitude: number; longitude: number }[];
  interactive?: boolean;
  fitPadding?: { top?: number; right?: number; bottom?: number; left?: number };
  maxZoom?: number;
  isEstimatedRoute?: boolean;
  mapVariant?: 'preview' | 'full';
  onMapPress?: (latitude: number, longitude: number) => void;
  style?: ViewStyle;
}

export function GoongInteractiveMap({
  height,
  center,
  zoom = 12,
  markers = [],
  polyline = [],
  interactive = true,
  onMapPress,
  style,
}: Props) {
  const containerRef = useRef<View>(null);
  const mapRef = useRef<Map | null>(null);
  const markerRefs = useRef<Marker[]>([]);

  useEffect(() => {
    const apiKey = getGoongMaptilesKey();
    const node = containerRef.current as unknown as HTMLDivElement | null;
    if (!apiKey || !node) return;

    goongjs.accessToken = apiKey;
    const map = new goongjs.Map({
      container: node,
      style: getGoongStyleUrl(),
      center: [center.longitude, center.latitude],
      zoom,
      interactive,
    });
    mapRef.current = map;

    const renderLayers = () => {
      if (polyline.length > 1) {
        if (map.getSource('route')) {
          (map.getSource('route') as GeoJSONSource).setData({
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: polyline.map((p) => [p.longitude, p.latitude]),
            },
          });
        } else {
          map.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: polyline.map((p) => [p.longitude, p.latitude]),
              },
            },
          });
          map.addLayer({
            id: 'route-line',
            type: 'line',
            source: 'route',
            paint: { 'line-color': '#059669', 'line-width': 5, 'line-opacity': 0.9 },
            layout: { 'line-cap': 'round', 'line-join': 'round' },
          });
        }

        const lngs = polyline.map((p) => p.longitude);
        const lats = polyline.map((p) => p.latitude);
        map.fitBounds(
          [
            [Math.min(...lngs), Math.min(...lats)],
            [Math.max(...lngs), Math.max(...lats)],
          ],
          { padding: 48, duration: 400, maxZoom: 15 },
        );
      }

      markerRefs.current.forEach((m) => m.remove());
      markerRefs.current = markers.map((m) => {
        const el = document.createElement('div');
        el.style.width = '16px';
        el.style.height = '16px';
        el.style.borderRadius = '8px';
        el.style.background = m.color;
        el.style.border = '2px solid #fff';
        el.style.boxShadow = '0 1px 4px rgba(0,0,0,0.3)';
        return new Marker({ element: el, anchor: 'center' })
          .setLngLat([m.longitude, m.latitude])
          .addTo(map);
      });
    };

    if (map.loaded()) {
      renderLayers();
    } else {
      map.on('load', renderLayers);
    }

    const clickHandler = onMapPress
      ? (e: MapMouseEvent) => onMapPress(e.lngLat.lat, e.lngLat.lng)
      : undefined;
    if (clickHandler) map.on('click', clickHandler);

    return () => {
      if (clickHandler) map.off('click', clickHandler);
      markerRefs.current.forEach((m) => m.remove());
      markerRefs.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [center.latitude, center.longitude, zoom, interactive, markers, polyline, onMapPress]);

  return (
    <View
      ref={containerRef}
      style={[styles.wrapper, height != null ? { height } : { flex: 1 }, style]}
      collapsable={false}
    />
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#e5e7eb',
  },
});
