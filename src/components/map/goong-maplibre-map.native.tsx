import {
  Camera,
  CameraRef,
  GeoJSONSource,
  Layer,
  Map,
  Marker,
} from '@maplibre/maplibre-react-native';
import type { Feature, LineString } from 'geojson';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  NativeSyntheticEvent,
  Platform,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { GoongMapMarker } from '@/components/map/goong-map.types';
import { getGoongMaptilesKey, getGoongStyleUrl } from '@/constants/map-tiles';
import { simplifyPolyline } from '@/utils/simplify-polyline';

interface Props {
  height?: number;
  center: { latitude: number; longitude: number };
  zoom?: number;
  markers?: GoongMapMarker[];
  polyline?: { latitude: number; longitude: number }[];
  interactive?: boolean;
  onMapPress?: (latitude: number, longitude: number) => void;
  style?: ViewStyle;
}

function computeBounds(
  points: { latitude: number; longitude: number }[],
): [number, number, number, number] {
  const lngs = points.map((p) => p.longitude);
  const lats = points.map((p) => p.latitude);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

/** Goong map via MapLibre native SDK (official Goong RN integration). */
export function GoongMapLibreMap({
  height,
  center,
  zoom = 12,
  markers = [],
  polyline = [],
  interactive = true,
  onMapPress,
  style,
}: Props) {
  const cameraRef = useRef<CameraRef>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const apiKey = getGoongMaptilesKey();
  const styleUrl = getGoongStyleUrl();
  const mapHeightStyle = height != null ? { height } : { flex: 1 as const };

  const simplifiedRoute = useMemo(() => simplifyPolyline(polyline), [polyline]);

  const routeFeature = useMemo((): Feature<LineString> | null => {
    if (simplifiedRoute.length < 2) return null;
    return {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: simplifiedRoute.map((p) => [p.longitude, p.latitude]),
      },
    };
  }, [simplifiedRoute]);

  const fitCamera = useCallback(() => {
    const points = [
      ...simplifiedRoute,
      ...markers.map((m) => ({ latitude: m.latitude, longitude: m.longitude })),
    ];

    if (points.length > 1) {
      cameraRef.current?.fitBounds(computeBounds(points), {
        padding: { top: 48, right: 48, bottom: 48, left: 48 },
        duration: 0,
      });
      return;
    }

    cameraRef.current?.jumpTo({
      center: [center.longitude, center.latitude],
      zoom,
    });
  }, [simplifiedRoute, markers, center.latitude, center.longitude, zoom]);

  const handlePress = (event: NativeSyntheticEvent<{ lngLat: [number, number] }>) => {
    if (!interactive || !onMapPress) return;
    const [longitude, latitude] = event.nativeEvent.lngLat;
    onMapPress(latitude, longitude);
  };

  if (!apiKey) {
    return (
      <View style={[styles.wrapper, mapHeightStyle, styles.centered, style]}>
        <Text style={styles.errorText}>Thiếu EXPO_PUBLIC_GOONG_MAPTILES_KEY</Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, mapHeightStyle, style]} collapsable={false}>
      <Map
        mapStyle={styleUrl}
        style={[styles.map, mapHeightStyle]}
        androidView={Platform.OS === 'android' ? 'texture' : undefined}
        logo={false}
        attribution
        onPress={handlePress}
        onDidFinishLoadingStyle={() => {
          setMapReady(true);
          setMapError(null);
          fitCamera();
        }}
        onDidFailLoadingMap={() => {
          setMapError('Không tải được style bản đồ Goong');
          console.warn('[GoongMapLibreMap] onDidFailLoadingMap', styleUrl);
        }}
        dragPan={interactive}
        touchZoom={interactive}
        touchRotate={false}
        touchPitch={false}
      >
        <Camera
          ref={cameraRef}
          initialViewState={{
            center: [center.longitude, center.latitude],
            zoom,
          }}
        />

        {routeFeature && (
          <GeoJSONSource id="route" data={routeFeature}>
            <Layer
              id="route-line"
              type="line"
              paint={{
                'line-color': '#059669',
                'line-width': 5,
                'line-opacity': 0.9,
              }}
              layout={{
                'line-cap': 'round',
                'line-join': 'round',
              }}
            />
          </GeoJSONSource>
        )}

        {markers.map((marker, index) => (
          <Marker
            key={`${marker.latitude}-${marker.longitude}-${index}`}
            id={`marker-${index}`}
            lngLat={[marker.longitude, marker.latitude]}
          >
            <View
              style={[
                styles.marker,
                {
                  backgroundColor: marker.color,
                  borderRadius: marker.label ? 3 : 8,
                },
              ]}
            />
          </Marker>
        ))}
      </Map>

      {!mapReady && !mapError && (
        <View style={[styles.overlay, styles.centered]}>
          <ActivityIndicator color="#059669" />
        </View>
      )}

      {mapError && (
        <View style={[styles.overlay, styles.centered]}>
          <Text style={styles.errorText}>{mapError}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#e5e7eb',
    position: 'relative',
  },
  map: {
    width: '100%',
  },
  overlay: {
    ...(StyleSheet.absoluteFill as object),
    backgroundColor: 'rgba(229, 231, 235, 0.85)',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 12,
    color: '#b91c1c',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  marker: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderColor: '#fff',
  },
});
