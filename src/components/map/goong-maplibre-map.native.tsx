import {
  Camera,
  CameraRef,
  MapRef,
  GeoJSONSource,
  Layer,
  Map,
  Marker,
} from '@maplibre/maplibre-react-native';
import type { Feature, LineString } from 'geojson';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  NativeSyntheticEvent,
  Platform,
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';

import { getVisibleMapAnchor } from '@/lib/map-viewport';
import type { GoongMapProps } from './goong-map.types';
import { getRoutePreviewMapStyle } from '@/constants/goong-preview-style.native';
import { getGoongMaptilesKey, getGoongStyleUrl } from '@/constants/map-tiles';
import { getCachedGoongStyle, preloadGoongMapStyle } from '@/utils/goong-style-cache';
import { mapPerfEnd, mapPerfMark, mapPerfStart } from '@/utils/map-perf-log';
import { simplifyPolyline } from '@/utils/simplify-polyline';

type Props = GoongMapProps;
const EMPTY_POINTS: NonNullable<Props['polyline']> = [];
const EMPTY_MARKERS: NonNullable<Props['markers']> = [];

const ROUTE_PREVIEW_MAX_ZOOM = 15;
const ROUTE_FULL_MAX_ZOOM = 17;

function computeBounds(
  points: { latitude: number; longitude: number }[],
): [number, number, number, number] {
  const lngs = points.map((p) => p.longitude);
  const lats = points.map((p) => p.latitude);
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

const DEFAULT_FIT_PADDING = { top: 48, right: 48, bottom: 48, left: 48 };

/** Goong map via MapLibre native SDK (official Goong RN integration). */
function GoongMapLibreMapInner({
  height,
  center,
  zoom = 12,
  markers = EMPTY_MARKERS,
  polyline = EMPTY_POINTS,
  interactive = true,
  fitPadding,
  maxZoom,
  isEstimatedRoute = false,
  mapVariant = 'full',
  onMapPress,
  onCameraIdle,
  onCameraMove,
  cameraRequest,
  cameraMode = 'route',
  style,
}: Props) {
  const isPreview = mapVariant === 'preview';
  const effectiveMaxZoom = maxZoom ?? (isPreview ? ROUTE_PREVIEW_MAX_ZOOM : ROUTE_FULL_MAX_ZOOM);
  const cameraRef = useRef<CameraRef>(null);
  const mapRef = useRef<MapRef>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const cameraVersion = useRef(0);
  const cameraRequestId = useRef<number | undefined>(undefined);
  const [retryVersion, setRetryVersion] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [stylePayload, setStylePayload] = useState(() => {
    if (isPreview) {
      return getCachedGoongStyle('preview') ?? getRoutePreviewMapStyle();
    }
    return getCachedGoongStyle('full') ?? getGoongStyleUrl();
  });
  const apiKey = getGoongMaptilesKey();
  const mapHeightStyle = height != null ? { height } : { flex: 1 as const };

  useEffect(() => {
    mapPerfStart('goongMap:mount-to-ready');
    mapPerfMark('goongMap:mount', {
      variant: mapVariant,
      styleCached: Boolean(getCachedGoongStyle(mapVariant)),
      polylinePoints: polyline.length,
      estimatedRoute: isEstimatedRoute,
    });

    if (isPreview || getCachedGoongStyle('full')) {
      return;
    }
    mapPerfStart('goongMap:style-preload');
    void preloadGoongMapStyle().then((loaded) => {
      if (loaded) {
        setStylePayload(loaded);
        mapPerfEnd('goongMap:style-preload', { cached: true });
      } else {
        mapPerfEnd('goongMap:style-preload', { cached: false });
      }
    });
  }, [isPreview, mapVariant, isEstimatedRoute, polyline.length]);

  const simplifiedRoute = useMemo(
    () => simplifyPolyline(polyline, isPreview ? 40 : 80),
    [polyline, isPreview],
  );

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

  const cameraPadding = useMemo(
    () => ({
      top: fitPadding?.top ?? DEFAULT_FIT_PADDING.top,
      right: fitPadding?.right ?? DEFAULT_FIT_PADDING.right,
      bottom: fitPadding?.bottom ?? DEFAULT_FIT_PADDING.bottom,
      left: fitPadding?.left ?? DEFAULT_FIT_PADDING.left,
    }),
    [fitPadding?.top, fitPadding?.right, fitPadding?.bottom, fitPadding?.left],
  );

  const fitCamera = useCallback(() => {
    const points = [
      ...simplifiedRoute,
      ...markers.map((m) => ({ latitude: m.latitude, longitude: m.longitude })),
    ];

    if (points.length > 1) {
      cameraRef.current?.fitBounds(computeBounds(points), {
        padding: {
          ...cameraPadding,
          top: cameraPadding.top + 12,
          bottom: cameraPadding.bottom + 12,
        },
        duration: 0,
      });
      return;
    }

    cameraRef.current?.jumpTo({
      center: [center.longitude, center.latitude],
      zoom,
    });
  }, [simplifiedRoute, markers, center.latitude, center.longitude, zoom, cameraPadding]);

  useEffect(() => {
    if (!mapReady) return;
    if (cameraMode !== 'picker') fitCamera();
  }, [mapReady, fitCamera, cameraMode]);

  useEffect(() => {
    if (!mapReady || !cameraRequest) return;
    if (cameraRequestId.current === cameraRequest.id) return;
    cameraRequestId.current = cameraRequest.id;
    cameraRef.current?.jumpTo({
      center: [cameraRequest.center.longitude, cameraRequest.center.latitude],
      zoom: cameraRequest.zoom,
      padding: cameraPadding,
    });
  }, [mapReady, cameraRequest, cameraPadding]);

  useEffect(() => {
    if (
      !mapReady ||
      cameraMode !== 'picker' ||
      !onCameraIdle ||
      !mapRef.current ||
      viewport.width <= 0
    )
      return;
    const version = ++cameraVersion.current;
    const map = mapRef.current;
    const anchor = getVisibleMapAnchor(viewport.width, viewport.height, cameraPadding);
    void Promise.all([map.unproject([anchor.x, anchor.y]), map.getZoom()])
      .then(([point, currentZoom]) => {
        if (version === cameraVersion.current)
          onCameraIdle({ center: { latitude: point[1], longitude: point[0] }, zoom: currentZoom });
      })
      .catch(() => {
        /* Preserve the previous pin if the native map is not ready. */
      });
  }, [mapReady, cameraMode, viewport.width, viewport.height, cameraPadding, onCameraIdle]);

  useEffect(() => {
    if (!mapReady || polyline.length < 2) return;
    mapPerfMark('goongMap:route-drawn', {
      points: polyline.length,
      estimatedRoute: isEstimatedRoute,
    });
  }, [mapReady, polyline.length, isEstimatedRoute]);

  const handlePress = (event: NativeSyntheticEvent<{ lngLat: [number, number] }>) => {
    if (!interactive || !onMapPress) return;
    const [longitude, latitude] = event.nativeEvent.lngLat;
    onMapPress(latitude, longitude);
  };

  if (!apiKey) {
    return (
      <View style={[styles.wrapper, mapHeightStyle, styles.centered, style]}>
        <Text style={styles.errorText}>
          Bản đồ chưa được cấu hình. Bạn vẫn có thể nhập địa chỉ để chọn địa điểm.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, mapHeightStyle, style]} collapsable={false}>
      <Map
        ref={mapRef}
        key={retryVersion}
        onLayout={(event) => {
          const { width, height: nextHeight } = event.nativeEvent.layout;
          setViewport((previous) =>
            previous.width === width && previous.height === nextHeight
              ? previous
              : { width, height: nextHeight },
          );
        }}
        onRegionWillChange={onCameraMove}
        onRegionDidChange={async (event) => {
          if (!onCameraIdle || !mapRef.current || viewport.width <= 0) return;
          const currentZoom = event.nativeEvent.zoom;
          const version = ++cameraVersion.current;
          const anchor = getVisibleMapAnchor(viewport.width, viewport.height, cameraPadding);
          try {
            const [longitude, latitude] = await mapRef.current.unproject([anchor.x, anchor.y]);
            if (version === cameraVersion.current)
              onCameraIdle({ center: { latitude, longitude }, zoom: currentZoom });
          } catch {
            /* Keep the last valid picker position. */
          }
        }}
        mapStyle={stylePayload}
        style={[styles.map, mapHeightStyle]}
        androidView={Platform.OS === 'android' ? 'surface' : undefined}
        preferredFramesPerSecond={Platform.OS === 'android' ? 30 : undefined}
        logo={false}
        attribution
        onPress={handlePress}
        onDidFinishLoadingStyle={() => {
          setMapReady(true);
          setMapError(null);
          mapPerfEnd('goongMap:mount-to-ready', { variant: mapVariant });
        }}
        onDidFailLoadingMap={() => {
          setMapError('Không tải được style bản đồ Goong');
          console.warn('[GoongMapLibreMap] Không tải được bản đồ.');
        }}
        dragPan={interactive}
        touchZoom={interactive}
        touchRotate={false}
        touchPitch={false}
      >
        <Camera
          ref={cameraRef}
          maxZoom={effectiveMaxZoom}
          initialViewState={{
            center: [center.longitude, center.latitude],
            zoom: Math.min(zoom, effectiveMaxZoom),
            padding: cameraMode === 'picker' ? cameraPadding : undefined,
          }}
        />

        {mapReady && routeFeature && (
          <GeoJSONSource id="route" data={routeFeature}>
            <Layer
              id="route-line"
              type="line"
              paint={{
                'line-color': isEstimatedRoute ? '#f97316' : '#059669',
                'line-width': isEstimatedRoute ? 4 : 5,
                'line-opacity': isEstimatedRoute ? 0.75 : 0.9,
              }}
              layout={{
                'line-cap': 'round',
                'line-join': 'round',
              }}
            />
          </GeoJSONSource>
        )}

        {mapReady &&
          markers.map((marker, index) => (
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
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMapReady(false);
              setMapError(null);
              setRetryVersion((n) => n + 1);
            }}
          >
            <Text style={styles.errorText}>Thử lại</Text>
          </Pressable>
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

export const GoongMapLibreMap = React.memo(GoongMapLibreMapInner);
