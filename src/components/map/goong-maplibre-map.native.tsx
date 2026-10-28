import { RouteCorridorLayer } from './route-corridor-layer.native';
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
import { Plus, Minus, Maximize2, LocateFixed, Settings } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  NativeSyntheticEvent,
  Platform,
  StyleSheet,
  Text,
  View,
  Pressable,
  Linking,
} from 'react-native';

import { useIsFocused, useFocusEffect } from 'expo-router';
import { useForegroundLocation } from '@/hooks/use-foreground-location.android';
import { AndroidRouteMarker } from './android-route-marker';
import { colors } from '@/theme/colors';
import { getVisibleMapAnchor } from '@/lib/map-viewport';
import type { GoongMapProps } from './goong-map.types';
import {
  getGoongMaptilesKey,
  getGoongStyleUrl,
  shouldUseGoongMetroProxy,
} from '@/constants/map-tiles';
import { getCachedGoongStyle, preloadGoongMapStyle } from '@/utils/goong-style-cache';
import type { StyleSpecification } from '@maplibre/maplibre-react-native';
import { mapPerfEnd, mapPerfMark, mapPerfStart } from '@/utils/map-perf-log';
import { simplifyPolyline } from '@/utils/simplify-polyline';

type Props = GoongMapProps;
const EMPTY_POINTS: NonNullable<Props['polyline']> = [];
const EMPTY_MARKERS: NonNullable<Props['markers']> = [];

const ROUTE_PREVIEW_MAX_ZOOM = 15;
const ROUTE_FULL_MAX_ZOOM = 16;

function isMetroGoongProxyEnabled(): boolean {
  return typeof shouldUseGoongMetroProxy === 'function' && shouldUseGoongMetroProxy();
}

function resolveInitialMapStyle(variant: 'preview' | 'full'): StyleSpecification | string | null {
  const cached = getCachedGoongStyle(variant);
  if (cached) return cached;
  // On emulator, wait for pre-parsed style JSON (sprite/sources rewritten to Metro proxy).
  if (isMetroGoongProxyEnabled()) return null;
  return getGoongStyleUrl() || null;
}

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
  controlsTopInset,
  center,
  zoom = 12,
  markers = EMPTY_MARKERS,
  polyline = EMPTY_POINTS,
  contextPolyline = EMPTY_POINTS,
  fitPoints,
  onMarkerPress,
  interactive = true,
  fitPadding,
  maxZoom,
  isEstimatedRoute = false,
  mapVariant = 'full',
  onMapPress,
  onLocateUser,
  onFollowingUserChange,
  locationEnabled = true,
  onCameraIdle,
  onCameraMove,
  cameraRequest,
  allowedArea,
  proximityLine,
  onPickerPositionChange,
  cameraMode = 'route',
  style,
}: Props) {
  const focused = useIsFocused();
  const gps = useForegroundLocation({ enabled: focused && locationEnabled });
  const [followingUser, setFollowingUser] = useState(false);
  const followingRef = useRef(false);
  const initialPickerFit = useRef(false);
  const motionAt = useRef(0);
  const motionVersion = useRef(0);
  const cameraActionVersion = useRef(0);
  const zoomTarget = useRef<number | null>(null);
  const zoomQueue = useRef<Promise<void> | null>(null);
  const followZoom = useRef<number | null>(null);
  useFocusEffect(
    useCallback(
      () => () => {
        followingRef.current = false;
        cameraActionVersion.current++;
        setFollowingUser(false);
      },
      [],
    ),
  );
  const focusedRef = useRef(focused);
  useEffect(() => {
    focusedRef.current = focused;
  }, [focused]);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const handleLocate = async () => {
    const action = ++cameraActionVersion.current;
    if (!gps.canAskAgain) {
      await Linking.openSettings();
      return;
    }
    const position = await gps.requestLocation();
    if (
      !mounted.current ||
      !focusedRef.current ||
      !position ||
      action !== cameraActionVersion.current
    )
      return;
    followingRef.current = true;
    followZoom.current = null;
    zoomTarget.current = null;
    setFollowingUser(true);
    onFollowingUserChange?.(true);
    onLocateUser?.(position);
  };
  const isPreview = mapVariant === 'preview';
  // Route-display maps use the lite style (no POI/shields). Pickers keep POI so
  // users can recognise the place they want to select.
  const styleVariant = cameraMode === 'picker' ? 'full' : 'preview';
  const effectiveMaxZoom = maxZoom ?? (isPreview ? ROUTE_PREVIEW_MAX_ZOOM : ROUTE_FULL_MAX_ZOOM);
  const cameraRef = useRef<CameraRef>(null);
  const mapRef = useRef<MapRef>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const cameraVersion = useRef(0);
  const cameraRequestId = useRef<number | undefined>(undefined);
  const [retryVersion, setRetryVersion] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [stylePayload, setStylePayload] = useState<StyleSpecification | string | null>(() =>
    resolveInitialMapStyle(styleVariant),
  );
  const apiKey = getGoongMaptilesKey();
  const mapHeightStyle = height != null ? { height } : { flex: 1 as const };

  const gestureStartedAt = useRef(0);
  const initialTilesLogged = useRef(false);
  const tilesSettledLogged = useRef(true);

  useEffect(() => {
    mapPerfStart('goongMap:mount-to-ready');
    mapPerfStart('goongMap:mount-to-tiles');
    mapPerfMark('goongMap:mount', {
      variant: mapVariant,
      styleCached: Boolean(getCachedGoongStyle(styleVariant)),
      style: styleVariant === 'full' ? 'full' : 'lite',
      polylinePoints: polyline.length,
      estimatedRoute: isEstimatedRoute,
    });

    if (!apiKey) return;
    let active = true;
    mapPerfStart('goongMap:style-preload');
    void Promise.resolve(preloadGoongMapStyle()).then((loaded) => {
      if (!active) return;
      if (loaded) {
        setStylePayload(getCachedGoongStyle(styleVariant) ?? loaded);
        mapPerfEnd('goongMap:style-preload', { cached: true, source: 'json' });
      } else if (isMetroGoongProxyEnabled()) {
        setMapError(
          'Không tải được bản đồ qua Metro. Kiểm tra Expo đang chạy (8081) và thử reload app.',
        );
        mapPerfEnd('goongMap:style-preload', { cached: false, source: 'proxy-failed' });
      } else {
        setStylePayload(getGoongStyleUrl() || null);
        mapPerfEnd('goongMap:style-preload', { cached: false, source: 'url-only' });
      }
    });
    return () => {
      active = false;
    };
  }, [apiKey, mapVariant, styleVariant, retryVersion]);

  const simplifiedRoute = useMemo(() => {
    if (!isPreview) return polyline;
    return simplifyPolyline(polyline, 200);
  }, [polyline, isPreview]);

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

  const contextFeature = useMemo(
    (): Feature<LineString> | null =>
      contextPolyline.length > 1
        ? {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: contextPolyline.map((p) => [p.longitude, p.latitude]),
            },
          }
        : null,
    [contextPolyline],
  );

  const cameraPadding = useMemo(
    () => ({
      top: fitPadding?.top ?? DEFAULT_FIT_PADDING.top,
      right: fitPadding?.right ?? DEFAULT_FIT_PADDING.right,
      bottom: fitPadding?.bottom ?? DEFAULT_FIT_PADDING.bottom,
      left: fitPadding?.left ?? DEFAULT_FIT_PADDING.left,
    }),
    [fitPadding?.top, fitPadding?.right, fitPadding?.bottom, fitPadding?.left],
  );
  const cameraPaddingRef = useRef(cameraPadding);
  useEffect(() => {
    cameraPaddingRef.current = cameraPadding;
  }, [cameraPadding]);

  const fitCamera = useCallback(() => {
    const padding = cameraPaddingRef.current;
    cameraActionVersion.current++;
    zoomTarget.current = null;
    const points = fitPoints ?? [
      ...contextPolyline,
      ...simplifiedRoute,
      ...markers.map((m) => ({ latitude: m.latitude, longitude: m.longitude })),
    ];

    if (points.length > 1) {
      cameraRef.current?.fitBounds(computeBounds(points), {
        padding: {
          ...padding,
          top: padding.top + 12,
          bottom: padding.bottom + 12,
        },
        duration: 0,
      });
      return;
    }

    cameraRef.current?.jumpTo({
      center: [center.longitude, center.latitude],
      zoom,
    });
  }, [
    contextPolyline,
    fitPoints,
    simplifiedRoute,
    markers,
    center.latitude,
    center.longitude,
    zoom,
  ]);

  const memoizedMarkers = useMemo(() => markers, [markers]);

  const routeFitKey = useMemo(() => {
    if (simplifiedRoute.length > 1) {
      const first = simplifiedRoute[0];
      const last = simplifiedRoute[simplifiedRoute.length - 1];
      return `route:${first.latitude},${first.longitude}:${last.latitude},${last.longitude}:${simplifiedRoute.length}`;
    }
    if (memoizedMarkers.length > 0) {
      return `markers:${memoizedMarkers.map((m) => `${m.latitude},${m.longitude}`).join('|')}`;
    }
    return `center:${center.latitude},${center.longitude}`;
  }, [simplifiedRoute, memoizedMarkers, center.latitude, center.longitude]);

  useEffect(() => {
    if (!mapReady) return;
    if (cameraMode !== 'picker' && !followingRef.current) fitCamera();
    if (cameraMode === 'picker' && allowedArea && !initialPickerFit.current) {
      initialPickerFit.current = true;
      fitCamera();
    }
  }, [mapReady, routeFitKey, cameraMode, allowedArea, fitCamera]);

  useEffect(() => {
    if (!focused || !mapReady || !followingUser || !gps.position) return;
    cameraRef.current?.jumpTo({
      center: [gps.position.longitude, gps.position.latitude],
      zoom: followZoom.current ?? Math.min(16, effectiveMaxZoom),
      padding: cameraPadding,
    });
  }, [focused, mapReady, followingUser, gps.position, effectiveMaxZoom, cameraPadding]);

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

  const handleZoom = (delta: number) => {
    const map = mapRef.current;
    const action = cameraActionVersion.current;
    if (!mapReady || !map || !focusedRef.current) return;
    zoomQueue.current = (zoomQueue.current ?? Promise.resolve())
      .then(async () => {
        if (
          !mounted.current ||
          !focusedRef.current ||
          mapRef.current !== map ||
          action !== cameraActionVersion.current
        )
          return;
        const currentZoom = zoomTarget.current ?? (await map.getZoom());
        if (
          !Number.isFinite(currentZoom) ||
          !mounted.current ||
          !focusedRef.current ||
          mapRef.current !== map ||
          action !== cameraActionVersion.current
        )
          return;
        const nextZoom = Math.max(0, Math.min(effectiveMaxZoom, currentZoom + delta));
        zoomTarget.current = nextZoom;
        if (followingRef.current) followZoom.current = nextZoom;
        cameraRef.current?.zoomTo(nextZoom, { duration: 0 });
      })
      .catch(() => {
        // Native map may be closing; keep its last valid viewport.
      });
  };
  const handleShowRoute = () => {
    if (!mapReady) return;
    followingRef.current = false;
    followZoom.current = null;
    setFollowingUser(false);
    onFollowingUserChange?.(false);
    fitCamera();
  };

  const handlePress = useCallback(
    (event: NativeSyntheticEvent<{ lngLat: [number, number] }>) => {
      if (!interactive || !onMapPress) return;
      const [longitude, latitude] = event.nativeEvent.lngLat;
      onMapPress(latitude, longitude);
    },
    [interactive, onMapPress],
  );

  const handleMarkerPress = useCallback(
    (marker: any) => {
      onMarkerPress?.(marker);
    },
    [onMarkerPress],
  );

  if (!apiKey) {
    return (
      <View style={[styles.wrapper, mapHeightStyle, styles.centered, style]}>
        <Text style={styles.errorText}>
          Bản đồ chưa được cấu hình. Bạn vẫn có thể nhập địa chỉ để chọn địa điểm.
        </Text>
      </View>
    );
  }

  const wrapperStyle = [
    styles.wrapper,
    Platform.OS === 'android' ? styles.wrapperAndroid : null,
    mapHeightStyle,
    style,
  ];

  return (
    <View style={wrapperStyle} collapsable={false} removeClippedSubviews={false}>
      {stylePayload && (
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
          onRegionWillChange={(event) => {
            const userInteraction = event.nativeEvent.userInteraction;
            if (!gestureStartedAt.current) {
              gestureStartedAt.current = Date.now();
              mapPerfMark('goongMap:gesture-start', {
                variant: mapVariant,
                source: 'will-change',
                userInteraction,
              });
            }
            if (userInteraction) {
              cameraActionVersion.current++;
              zoomTarget.current = null;
              // Only re-render when following actually turns off.
              if (followingRef.current) {
                followingRef.current = false;
                setFollowingUser(false);
                onFollowingUserChange?.(false);
              }
            }
            if (!followingRef.current) onCameraMove?.();
          }}
          onRegionIsChanging={async (event) => {
            if (!gestureStartedAt.current) {
              gestureStartedAt.current = Date.now();
              mapPerfMark('goongMap:gesture-start', {
                variant: mapVariant,
                source: 'is-changing',
                userInteraction: event.nativeEvent.userInteraction,
              });
            }
            if (
              !onPickerPositionChange ||
              !mapRef.current ||
              viewport.width <= 0 ||
              Date.now() - motionAt.current < 250
            )
              return;
            motionAt.current = Date.now();
            const version = ++motionVersion.current;
            const anchor = getVisibleMapAnchor(viewport.width, viewport.height, cameraPadding);
            try {
              const [longitude, latitude] = await mapRef.current.unproject([anchor.x, anchor.y]);
              if (version === motionVersion.current)
                onPickerPositionChange({ latitude, longitude });
            } catch {
              /* Chờ tọa độ ổn định, không gọi mạng. */
            }
          }}
          onRegionDidChange={async (event) => {
            if (gestureStartedAt.current) {
              mapPerfMark('goongMap:gesture-end', {
                variant: mapVariant,
                ms: Date.now() - gestureStartedAt.current,
                zoom: Math.round(event.nativeEvent.zoom * 10) / 10,
              });
              gestureStartedAt.current = 0;
              tilesSettledLogged.current = false;
              mapPerfStart('goongMap:tiles-after-gesture');
            }
            motionVersion.current++;
            if (followingRef.current || !onCameraIdle || !mapRef.current || viewport.width <= 0)
              return;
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
          style={[styles.map, mapHeightStyle, height == null ? styles.mapFlex : null]}
          androidView={Platform.OS === 'android' ? 'surface' : undefined}
          logo={false}
          attribution
          onPress={handlePress}
          onDidFinishLoadingStyle={() => {
            setMapReady(true);
            setMapError(null);
            mapPerfEnd('goongMap:mount-to-ready', { variant: mapVariant });
            requestAnimationFrame(() => {
              if (!followingRef.current) fitCamera();
            });
          }}
          onDidFinishRenderingMapFully={() => {
            if (!initialTilesLogged.current) {
              initialTilesLogged.current = true;
              mapPerfEnd('goongMap:mount-to-tiles', { variant: mapVariant });
            } else if (!tilesSettledLogged.current) {
              tilesSettledLogged.current = true;
              mapPerfEnd('goongMap:tiles-after-gesture', { variant: mapVariant });
            }
          }}
          onDidFailLoadingMap={() => {
            mapPerfMark('goongMap:load-failed', { variant: mapVariant });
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

          {mapReady && allowedArea && (
            <RouteCorridorLayer area={allowedArea} line={proximityLine} />
          )}
          {mapReady && contextFeature && (
            <GeoJSONSource id="route-context" data={contextFeature}>
              <Layer
                id="route-context-line"
                type="line"
                paint={{ 'line-color': '#64748b', 'line-width': 3 }}
                layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              />
            </GeoJSONSource>
          )}
          {mapReady && routeFeature && (
            <GeoJSONSource id="route" data={routeFeature}>
              <Layer
                id="route-line"
                afterId={contextFeature ? 'route-context-line' : undefined}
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
            memoizedMarkers.map((marker, index) => (
              <Marker
                key={marker.id ?? marker.role ?? `marker-${index}`}
                id={marker.id ?? marker.role ?? `marker-${index}`}
                lngLat={[marker.longitude, marker.latitude]}
                onPress={() => handleMarkerPress(marker)}
                anchor={Platform.OS === 'android' && Boolean(marker.role) ? 'bottom' : 'center'}
              >
                {Platform.OS === 'android' && marker.role ? (
                  <AndroidRouteMarker
                    role={marker.role}
                    title={marker.title}
                    label={marker.label}
                    color={marker.color}
                    icon={marker.icon}
                  />
                ) : (
                  <View
                    accessible
                    accessibilityLabel={marker.title}
                    style={[
                      styles.marker,
                      { backgroundColor: marker.color, borderRadius: marker.label ? 3 : 8 },
                      marker.label && marker.label.length <= 3
                        ? { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' }
                        : undefined,
                    ]}
                  >
                    {marker.label && marker.label.length <= 3 && (
                      <Text style={{ color: colors.white, fontWeight: '700' }}>{marker.label}</Text>
                    )}
                  </View>
                )}
              </Marker>
            ))}
          {mapReady && Platform.OS === 'android' && gps.position && (
            <Marker id="user-position" lngLat={[gps.position.longitude, gps.position.latitude]}>
              <AndroidRouteMarker role="user" />
            </Marker>
          )}
        </Map>
      )}
      {Platform.OS === 'android' && interactive && locationEnabled && (
        <View
          cssInterop={false}
          style={[styles.navigationControls, { top: (controlsTopInset ?? cameraPadding.top) + 8 }]}
        >
          <View cssInterop={false} style={styles.zoomControls}>
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              accessibilityLabel="Phóng to bản đồ"
              disabled={!mapReady}
              onPress={() => handleZoom(1)}
              style={styles.zoomButton}
            >
              <Plus size={22} color={colors.primary} />
            </Pressable>
            <Pressable
              cssInterop={false}
              accessibilityRole="button"
              accessibilityLabel="Thu nhỏ bản đồ"
              disabled={!mapReady}
              onPress={() => handleZoom(-1)}
              style={styles.zoomButton}
            >
              <Minus size={22} color={colors.primary} />
            </Pressable>
            {(cameraMode === 'route' || allowedArea) &&
              (markers.length > 0 || simplifiedRoute.length > 0) && (
                <Pressable
                  cssInterop={false}
                  accessibilityRole="button"
                  accessibilityLabel="Xem toàn bộ lộ trình"
                  disabled={!mapReady}
                  onPress={handleShowRoute}
                  style={styles.zoomButton}
                >
                  <Maximize2 size={20} color={colors.primary} />
                </Pressable>
              )}
          </View>
        </View>
      )}
      {Platform.OS === 'android' && locationEnabled && (
        <View
          cssInterop={false}
          style={[styles.locationControls, { top: (controlsTopInset ?? cameraPadding.top) + 8 }]}
        >
          <Pressable
            cssInterop={false}
            accessibilityRole="button"
            accessibilityLabel={
              !gps.canAskAgain ? 'Mở cài đặt định vị' : 'Về vị trí hiện tại của bạn'
            }
            accessibilityState={{ busy: gps.status === 'locating', selected: followingUser }}
            onPress={() => {
              void handleLocate().catch(() => {});
            }}
            style={[styles.zoomButton, followingUser && styles.followingButton]}
          >
            {!gps.canAskAgain ? (
              <Settings size={22} color={followingUser ? colors.white : colors.primary} />
            ) : gps.status === 'locating' ? (
              <ActivityIndicator
                size="small"
                color={followingUser ? colors.white : colors.primary}
              />
            ) : (
              <LocateFixed size={22} color={followingUser ? colors.white : colors.primary} />
            )}
          </Pressable>
          {gps.errorMessage && (
            <Text cssInterop={false} accessibilityRole="alert" style={styles.locationError}>
              {gps.errorMessage}
            </Text>
          )}
        </View>
      )}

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
  wrapperAndroid: {
    overflow: 'visible',
  },
  map: {
    width: '100%',
  },
  mapFlex: {
    flex: 1,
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
  navigationControls: { position: 'absolute', left: 12 },
  zoomControls: { flexDirection: 'row', gap: 6 },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followingButton: { backgroundColor: colors.primary },
  locationControls: {
    position: 'absolute',
    right: 12,
    maxWidth: 230,
    alignItems: 'flex-end',
    gap: 6,
  },
  locationError: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.white,
    color: colors.danger,
    fontSize: 12,
  },
  marker: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderColor: '#fff',
  },
});

export const GoongMapLibreMap = React.memo(GoongMapLibreMapInner);
