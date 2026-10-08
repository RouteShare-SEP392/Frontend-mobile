import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import MapView, {
  MapPressEvent,
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
} from 'react-native-maps';

import { GoongMapMarker } from '@/components/map/goong-map.types';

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

function regionFromCenter(center: { latitude: number; longitude: number }, zoom = 12): Region {
  const delta = 360 / 2 ** zoom;
  return {
    latitude: center.latitude,
    longitude: center.longitude,
    latitudeDelta: Math.max(delta, 0.02),
    longitudeDelta: Math.max(delta, 0.02),
  };
}

function markerPinColor(color: string): 'red' | 'blue' | 'green' | 'orange' | 'purple' {
  if (color.includes('2563eb') || color.includes('blue')) return 'blue';
  if (color.includes('f97316') || color.includes('orange')) return 'orange';
  if (color.includes('dc2626') || color.includes('red')) return 'red';
  if (color.includes('059669') || color.includes('green')) return 'green';
  return 'purple';
}

/** Google Maps fallback for Expo Go quick dev. */
export function GoongExpoGoMap({
  height,
  center,
  zoom = 12,
  markers = [],
  polyline = [],
  interactive = true,
  onMapPress,
  style,
}: Props) {
  const mapRef = useRef<MapView>(null);
  const [mapReady, setMapReady] = useState(false);

  const fitPoints = useMemo(() => {
    const points = [
      ...polyline,
      ...markers.map((m) => ({ latitude: m.latitude, longitude: m.longitude })),
    ];
    if (points.length > 0) return points;
    return [{ latitude: center.latitude, longitude: center.longitude }];
  }, [polyline, markers, center.latitude, center.longitude]);

  const fitMap = useCallback(() => {
    if (!mapRef.current) return;

    if (fitPoints.length > 1) {
      mapRef.current.fitToCoordinates(fitPoints, {
        edgePadding: { top: 48, right: 48, bottom: 48, left: 48 },
        animated: false,
      });
      return;
    }

    mapRef.current.animateToRegion(regionFromCenter(center, zoom), 0);
  }, [fitPoints, center.latitude, center.longitude, zoom]);

  useEffect(() => {
    if (!mapReady) return;
    fitMap();
  }, [mapReady, fitMap]);

  const handlePress = (event: MapPressEvent) => {
    if (!interactive || !onMapPress) return;
    const { latitude, longitude } = event.nativeEvent.coordinate;
    onMapPress(latitude, longitude);
  };

  return (
    <View
      style={[styles.wrapper, height != null ? { height } : { flex: 1 }, style]}
      collapsable={false}
    >
      <MapView
        ref={mapRef}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        style={StyleSheet.absoluteFill as object}
        initialRegion={regionFromCenter(center, zoom)}
        onPress={handlePress}
        onMapReady={() => setMapReady(true)}
        loadingEnabled
        showsUserLocation={false}
        showsCompass={interactive}
        zoomEnabled={interactive}
        scrollEnabled={interactive}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
      >
        {polyline.length > 1 && (
          <Polyline
            coordinates={polyline}
            strokeColor="#059669"
            strokeWidth={5}
            lineCap="round"
            lineJoin="round"
          />
        )}

        {markers.map((marker, index) => (
          <Marker
            key={`${marker.latitude}-${marker.longitude}-${index}`}
            coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
            title={marker.label}
            pinColor={markerPinColor(marker.color)}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#e5e7eb',
  },
});
