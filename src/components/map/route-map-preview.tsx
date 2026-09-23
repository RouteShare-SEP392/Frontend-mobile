import React, { useMemo } from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import Constants from 'expo-constants';
import { ENV } from '@/config/env';
import type { GeoAddress } from '@/types/trip';
import { MockRouteMap } from './mock-route-map';

// Expo Go can't load custom native modules like @rnmapbox/maps — only a
// native dev-client build or the web target can. Requiring the module at
// import time crashes immediately in Expo Go, so it's deferred behind this
// guard and only pulled in on platforms that can actually run it.
//
// `appOwnership` is deprecated and can be `null` in newer Expo Go builds —
// check both it and the current `executionEnvironment` so Expo Go is never
// misdetected as a dev-client/standalone build (which would let the native
// require below run and crash).
const isExpoGo =
  Constants.appOwnership === 'expo' ||
  Constants.executionEnvironment === Constants.ExecutionEnvironment.StoreClient;
const hasValidMapboxToken = ENV.MAPBOX_ACCESS_TOKEN !== 'pk_PLACEHOLDER_MAPBOX_TOKEN';
const canUseNativeMapbox = (Platform.OS === 'web' || !isExpoGo) && hasValidMapboxToken;

type NativeMapComponent = React.ComponentType<React.PropsWithChildren<Record<string, unknown>>>;

let Mapbox: { setAccessToken: (token: string) => void } | undefined;
let MapView: NativeMapComponent | undefined;
let Camera: NativeMapComponent | undefined;
let PointAnnotation: NativeMapComponent | undefined;

if (canUseNativeMapbox) {
  try {
    // A static `import` would run unconditionally at module-evaluation time
    // (before this guard could run) and crash Expo Go immediately.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const RNMapbox = require('@rnmapbox/maps');
    Mapbox = RNMapbox.default;
    MapView = RNMapbox.MapView;
    Camera = RNMapbox.Camera;
    PointAnnotation = RNMapbox.PointAnnotation;
    Mapbox!.setAccessToken(ENV.MAPBOX_ACCESS_TOKEN);
  } catch (err) {
    // @rnmapbox/maps failed to load/initialize on this platform (e.g. web
    // build without native module support) — fall back to MockRouteMap
    // below instead of crashing the screen.
    console.warn('[RouteMapPreview] Failed to load @rnmapbox/maps, falling back to mock map:', err);
    Mapbox = undefined;
    MapView = undefined;
    Camera = undefined;
    PointAnnotation = undefined;
  }
}

interface RouteMapPreviewProps {
  origin: GeoAddress | null;
  destination: GeoAddress | null;
  height?: number;
}

/** Real Mapbox map showing the searched origin/destination — replaces the static MockRouteMap. */
export function RouteMapPreview({ origin, destination, height = 210 }: RouteMapPreviewProps) {
  const centerCoordinate = useMemo((): [number, number] => {
    if (origin && destination) {
      return [
        (origin.longitude + destination.longitude) / 2,
        (origin.latitude + destination.latitude) / 2,
      ];
    }
    const point = origin ?? destination;
    return point ? [point.longitude, point.latitude] : [106.6297, 10.8231]; // Ho Chi Minh City fallback
  }, [origin, destination]);

  if (!canUseNativeMapbox || !MapView || !Camera || !PointAnnotation) {
    const notice = !hasValidMapboxToken
      ? 'Chưa cấu hình Mapbox — đang hiện bản đồ minh hoạ'
      : 'Bản đồ thật cần build dev client — đang hiện bản đồ minh hoạ trong Expo Go';
    return (
      <View style={[styles.container, { height }]}>
        <MockRouteMap height={height} showDetailTags={false} />
        <View style={styles.expoGoNotice}>
          <Text style={styles.expoGoNoticeText}>{notice}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <MapView style={StyleSheet.absoluteFill} scaleBarEnabled={false} logoEnabled={false}>
        <Camera zoomLevel={origin && destination ? 11 : 13} centerCoordinate={centerCoordinate} />
        {origin && (
          <PointAnnotation id="origin" coordinate={[origin.longitude, origin.latitude]}>
            <View style={styles.originMarker} />
          </PointAnnotation>
        )}
        {destination && (
          <PointAnnotation
            id="destination"
            coordinate={[destination.longitude, destination.latitude]}
          >
            <View style={styles.destinationMarker} />
          </PointAnnotation>
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#f0f5f2',
  },
  originMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#2563eb',
    borderWidth: 2.5,
    borderColor: '#ffffff',
  },
  destinationMarker: {
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: '#f97316',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  expoGoNotice: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(17, 24, 39, 0.75)',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  expoGoNoticeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
});
