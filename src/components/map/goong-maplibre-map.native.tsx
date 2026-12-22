import {
  STOP_LABEL_ZOOM,
  STOP_FOCUS_ZOOM,
  stopMapName,
  routeWidth,
  driverPinStyle,
  routeMarkerPresentation,
} from '@/lib/route-marker-presentation';
import { restMapOverlay } from '@/lib/rest-map-overlay';
import { UserAccuracyLayer } from './user-accuracy-layer.native';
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
import { LocateFixed, Settings } from 'lucide-react-native';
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
import { colors, mapColors } from '@/theme/colors';
import { getVisibleMapAnchor } from '@/lib/map-viewport';
import type { GoongMapProps } from './goong-map.types';
import { getGoongMaptilesKey } from '@/constants/map-tiles';
import { getCachedGoongStyle, preloadGoongMapStyle } from '@/utils/goong-style-cache';
import { mapPerfCancel, mapPerfEnd, mapPerfMark, mapPerfStart } from '@/utils/map-perf-log';

type Props = GoongMapProps;
const EMPTY_POINTS: NonNullable<Props['polyline']> = [];
const EMPTY_MARKERS: NonNullable<Props['markers']> = [];

const ROUTE_PREVIEW_MAX_ZOOM = 15;
const ROUTE_FULL_MAX_ZOOM = 19;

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
  showMapControls = true,
  center,
  zoom = 12,
  markers: sourceMarkers = EMPTY_MARKERS,
  polyline = EMPTY_POINTS,
  contextPolyline = EMPTY_POINTS,
  accessLines: sourceLines,
  routeColor,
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
  onUserZoom,
  androidFrameRateLimit = 30,
  mapStyleDetail,
  cameraRequest,
  allowedArea,
  proximityLine,
  onPickerPositionChange,
  cameraMode = 'route',
  style,
}: Props) {
  const focused = useIsFocused();
  const perfId = React.useId();
  const firstFrameLogged = useRef(false),
    fullFrameLogged = useRef(false);
  const gps = useForegroundLocation({ enabled: focused && locationEnabled });
  const [followingUser, setFollowingUser] = useState(false);
  const followingRef = useRef(false);
  const initialPickerFit = useRef(false);
  const motionAt = useRef(0);
  const motionVersion = useRef(0);
  const cameraActionVersion = useRef(0);
  const zoomTarget = useRef<number | null>(null);
  const gestureStartZoom = useRef<number | null>(null);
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
  const isPreview = mapVariant === 'preview';
  const { markers, accessLines } = React.useMemo(
    () =>
      restMapOverlay(
        sourceMarkers,
        contextPolyline.length > 1 ? contextPolyline : polyline,
        sourceLines,
      ),
    [sourceMarkers, polyline, contextPolyline, sourceLines],
  );
  const styleVariant = cameraMode === 'picker' || mapStyleDetail === 'full' ? 'full' : 'preview';
  const hasRest = markers.some((m) => m.variant === 'rest-dot');
  const effectiveMaxZoom =
    maxZoom ??
    (isPreview && !hasRest && polyline.length < 2 ? ROUTE_PREVIEW_MAX_ZOOM : ROUTE_FULL_MAX_ZOOM);
  const cameraRef = useRef<CameraRef>(null);
  const mapRef = useRef<MapRef>(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const cameraVersion = useRef(0);
  const [markerZoom, setMarkerZoom] = useState(zoom);
  const restPressedAt = useRef(0);
  const [selectedRest, setSelectedRest] = useState<string | null>(null);
  const activeRest = markers.find(
    (m) => m.variant === 'rest-dot' && (m.id ?? m.label) === selectedRest,
  );
  const stopNames = useMemo(
    () => ({
      type: 'FeatureCollection' as const,
      features: markers.flatMap((m) =>
        m.variant === 'rest-dot' && m.title && m !== activeRest
          ? [
              {
                type: 'Feature' as const,
                geometry: { type: 'Point' as const, coordinates: [m.longitude, m.latitude] },
                properties: { name: stopMapName(m.title) },
              },
            ]
          : [],
      ),
    }),
    [markers, activeRest],
  );
  const width = routeWidth(markerZoom);
  const [markerMapBearing, setMarkerMapBearing] = useState(0);
  const cameraRequestId = useRef<number | undefined>(undefined);
  const [retryVersion, setRetryVersion] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  useEffect(() => {
    firstFrameLogged.current = false;
    fullFrameLogged.current = false;
    for (const phase of ['style-ready', 'first-frame', 'fully-rendered'])
      mapPerfStart(`goongMap:${perfId}:${phase}`);
    return () => {
      for (const phase of ['style-ready', 'first-frame', 'fully-rendered'])
        mapPerfCancel(`goongMap:${perfId}:${phase}`);
    };
  }, [perfId, retryVersion]);
  const [mapError, setMapError] = useState<string | null>(null);
  const [stylePayload, setStylePayload] = useState(() => getCachedGoongStyle(styleVariant));
  const mapStyle = getCachedGoongStyle(styleVariant) ?? stylePayload;
  const apiKey = getGoongMaptilesKey();
  const mapHeightStyle = height != null ? { height } : { flex: 1 as const };

  useEffect(() => {
    if (!apiKey) return;
    const cached = getCachedGoongStyle(styleVariant);
    if (cached) return;
    let active = true;
    const phase = `goongMap:${perfId}:style-preload`;
    mapPerfStart(phase);
    void Promise.resolve(preloadGoongMapStyle()).then((loaded) => {
      if (!active) return;
      if (loaded) {
        setStylePayload(getCachedGoongStyle(styleVariant) ?? loaded);
        mapPerfEnd(phase, { cached: true });
      } else {
        setMapError('Không tải được bản đồ Goong. Vui lòng thử lại.');
        mapPerfEnd(phase, { cached: false });
      }
    });
    return () => {
      active = false;
      mapPerfCancel(phase);
    };
  }, [apiKey, styleVariant, retryVersion, perfId]);

  // Keep the saved road geometry: stride sampling cuts across bends at live zoom levels.
  const routePoints = polyline;

  const routeFeature = useMemo((): Feature<LineString> | null => {
    if (routePoints.length < 2) return null;
    return {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: routePoints.map((p) => [p.longitude, p.latitude]),
      },
    };
  }, [routePoints]);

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

  const pickerGesture = useRef(false);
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
    cameraActionVersion.current++;
    zoomTarget.current = null;
    const points = fitPoints ?? [
      ...contextPolyline,
      ...routePoints,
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
  }, [
    contextPolyline,
    fitPoints,
    routePoints,
    markers,
    center.latitude,
    center.longitude,
    zoom,
    cameraPadding,
  ]);

  const isRouteRecenter =
    cameraMode === 'route' &&
    !onLocateUser &&
    !onFollowingUserChange &&
    (markers.length > 0 || routePoints.length > 0);

  const handleLocate = async () => {
    const action = ++cameraActionVersion.current;
    if (isRouteRecenter) {
      fitCamera();
      return;
    }
    if (followingRef.current) {
      followingRef.current = false;
      followZoom.current = null;
      zoomTarget.current = null;
      setFollowingUser(false);
      onFollowingUserChange?.(false);
      if (cameraMode === 'route' || markers.length > 0 || routePoints.length > 0) {
        fitCamera();
      }
      return;
    }
    if (gps.status === 'disabled' && Platform.OS === 'android') {
      await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS').catch(() =>
        Linking.openSettings(),
      );
      return;
    }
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
    if (cameraMode === 'picker' && onLocateUser) {
      onLocateUser(position);
      return;
    }
    followingRef.current = true;
    followZoom.current = null;
    zoomTarget.current = null;
    setFollowingUser(true);
    onFollowingUserChange?.(true);
    onLocateUser?.(position);
  };

  useEffect(() => {
    if (!mapReady) return;
    if (cameraMode !== 'picker' && !followingRef.current) fitCamera();
    if (cameraMode === 'picker' && allowedArea && !initialPickerFit.current) {
      initialPickerFit.current = true;
      fitCamera();
    }
  }, [mapReady, fitCamera, cameraMode, allowedArea]);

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
    if (cameraRequest.bounds) {
      cameraRef.current?.jumpTo({
        center: [cameraRequest.center.longitude, cameraRequest.center.latitude],
        bearing: cameraRequest.bearing ?? 0,
      });
      cameraRef.current?.fitBounds(cameraRequest.bounds, { padding: cameraPadding, duration: 0 });
      return;
    }
    cameraRef.current?.jumpTo({
      center: [cameraRequest.center.longitude, cameraRequest.center.latitude],
      zoom: cameraRequest.zoom,
      bearing: cameraRequest.bearing,
      padding: cameraPadding,
    });
  }, [mapReady, cameraRequest, cameraPadding]);

  useEffect(() => {
    if (
      !mapReady ||
      cameraMode !== 'picker' ||
      pickerGesture.current ||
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

  const notifyUserZoom = (zoom: number, userInteraction: boolean) => {
    if (
      !userInteraction ||
      gestureStartZoom.current == null ||
      Math.abs(zoom - gestureStartZoom.current) < 0.01
    )
      return;
    gestureStartZoom.current = null;
    onUserZoom?.();
  };

  const handlePress = (event: NativeSyntheticEvent<{ lngLat: [number, number] }>) => {
    // Android also delivers the marker tap to the underlying map.
    if (Date.now() - restPressedAt.current < 300) return;
    setSelectedRest(null);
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
      {mapStyle && (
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
            if (event.nativeEvent.userInteraction) setSelectedRest(null);
            gestureStartZoom.current =
              onUserZoom && event.nativeEvent.userInteraction ? event.nativeEvent.zoom : null;
            if (event.nativeEvent.userInteraction) {
              followingRef.current = false;
              cameraActionVersion.current++;
              zoomTarget.current = null;
              setFollowingUser(false);
              onFollowingUserChange?.(false);
            }
            if (!followingRef.current && event.nativeEvent.userInteraction) {
              pickerGesture.current = true;
              cameraVersion.current++;
              onCameraMove?.();
            }
          }}
          onRegionIsChanging={async (event) => {
            if (hasRest || routeFeature) setMarkerZoom(Math.round(event.nativeEvent.zoom * 4) / 4);
            notifyUserZoom(event.nativeEvent.zoom, event.nativeEvent.userInteraction);
            if (
              !onPickerPositionChange ||
              !mapRef.current ||
              viewport.width <= 0 ||
              Date.now() - motionAt.current < 120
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
            pickerGesture.current = false;
            setMarkerZoom(event.nativeEvent.zoom);
            if (event.nativeEvent.zoom <= 11) setSelectedRest(null);
            notifyUserZoom(event.nativeEvent.zoom, event.nativeEvent.userInteraction);
            gestureStartZoom.current = null;
            setMarkerMapBearing(event.nativeEvent.bearing);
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
          mapStyle={mapStyle}
          style={[styles.map, mapHeightStyle]}
          androidView={Platform.OS === 'android' ? 'surface' : undefined}
          preferredFramesPerSecond={Platform.OS === 'android' ? androidFrameRateLimit : undefined}
          logo={false}
          attribution
          onPress={handlePress}
          onDidFinishLoadingStyle={() => {
            setMapReady(true);
            setMapError(null);
            mapPerfEnd(`goongMap:${perfId}:style-ready`);
          }}
          onDidFinishRenderingFrame={() => {
            if (firstFrameLogged.current) return;
            firstFrameLogged.current = true;
            mapPerfEnd(`goongMap:${perfId}:first-frame`);
          }}
          onDidFinishRenderingMapFully={() => {
            if (fullFrameLogged.current) return;
            fullFrameLogged.current = true;
            mapPerfEnd(`goongMap:${perfId}:fully-rendered`);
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

          {mapReady && allowedArea && (
            <RouteCorridorLayer area={allowedArea} line={proximityLine} />
          )}
          {mapReady && contextFeature && (
            <GeoJSONSource id="route-context" data={contextFeature}>
              <Layer
                id="route-context-line"
                type="line"
                paint={{ 'line-color': mapColors.routeContext, 'line-width': 3 }}
                layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              />
            </GeoJSONSource>
          )}
          {mapReady && !!accessLines?.length && (
            <GeoJSONSource
              id="booking-access"
              data={{
                type: 'Feature',
                properties: {},
                geometry: {
                  type: 'MultiLineString',
                  coordinates: accessLines.map((line) =>
                    line.map((p) => [p.longitude, p.latitude]),
                  ),
                },
              }}
            >
              <Layer
                id="booking-access-line"
                type="line"
                paint={{
                  'line-color': colors.textSecondary,
                  'line-width': 3,
                  'line-dasharray': [1, 2],
                }}
              />
            </GeoJSONSource>
          )}
          {mapReady && routeFeature && (
            <GeoJSONSource id="route" data={routeFeature}>
              <Layer
                id="route-outline"
                afterId={contextFeature ? 'route-context-line' : undefined}
                type="line"
                paint={{
                  'line-color': isEstimatedRoute
                    ? mapColors.routeEstimated
                    : routeColor
                      ? colors.text
                      : colors.primary,
                  'line-width': width + 1,
                  'line-opacity': isEstimatedRoute ? 0.45 : 0.85,
                }}
                layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              />
              <Layer
                id="route-line"
                afterId="route-outline"
                type="line"
                paint={{
                  'line-color': isEstimatedRoute
                    ? mapColors.routeEstimated
                    : (routeColor ?? mapColors.route),
                  'line-width': width,
                  'line-opacity': isEstimatedRoute ? 0.75 : 0.9,
                }}
                layout={{
                  'line-cap': 'round',
                  'line-join': 'round',
                }}
              />
            </GeoJSONSource>
          )}

          {mapReady && stopNames.features.length > 0 && (
            <GeoJSONSource id="stop-names" data={stopNames}>
              <Layer
                id="stop-labels"
                type="symbol"
                minzoom={STOP_LABEL_ZOOM}
                layout={{
                  'text-field': ['get', 'name'],
                  'text-size': 13,
                  'text-max-width': 12,
                  'text-variable-anchor': ['left', 'right', 'top', 'bottom'],
                  'text-radial-offset': 1,
                  'text-padding': 5,
                  'text-justify': 'auto',
                }}
                paint={{
                  'text-color': colors.text,
                  'text-halo-color': colors.white,
                  'text-halo-width': 2,
                }}
              />
            </GeoJSONSource>
          )}
          {mapReady && <UserAccuracyLayer markers={markers} />}
          {mapReady &&
            markers.map((marker, index) =>
              marker.variant === 'rest-dot' && markerZoom <= 11 ? null : (
                <Marker
                  key={marker.id ?? marker.role ?? `marker-${index}`}
                  id={marker.id ?? marker.role ?? `marker-${index}`}
                  lngLat={[marker.longitude, marker.latitude]}
                  style={
                    marker.variant
                      ? {
                          zIndex:
                            marker.variant === 'user'
                              ? 40
                              : marker.variant === 'vehicle' || marker.variant === 'navigation'
                                ? 30
                                : driverPinStyle(marker.variant)
                                  ? 22
                                  : 20,
                        }
                      : undefined
                  }
                  onPress={() => {
                    if (interactive && cameraMode === 'route' && marker.variant === 'rest-dot') {
                      cameraRef.current?.easeTo({
                        center: [marker.longitude, marker.latitude],
                        zoom: Math.min(Math.max(markerZoom, STOP_FOCUS_ZOOM), effectiveMaxZoom),
                        padding: cameraPadding,
                        duration: 350,
                      });
                      restPressedAt.current = Date.now();
                      setSelectedRest(marker.id ?? marker.label ?? null);
                    }
                    onMarkerPress?.(marker);
                  }}
                  anchor={routeMarkerPresentation(marker).anchor}
                >
                  {marker.variant ||
                  marker.role === 'origin' ||
                  (Platform.OS === 'android' && marker.role) ? (
                    <AndroidRouteMarker
                      role={marker.role ?? 'waypoint'}
                      variant={marker.variant}
                      compact={marker.compact}
                      bearing={marker.bearing}
                      vehicleType={marker.vehicleType}
                      mapBearing={markerMapBearing}
                      selected={marker === activeRest}
                      mapZoom={markerZoom}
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
                          ? {
                              width: 26,
                              height: 26,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }
                          : undefined,
                      ]}
                    >
                      {marker.label && marker.label.length <= 3 && (
                        <Text style={{ color: colors.white, fontWeight: '700' }}>
                          {marker.label}
                        </Text>
                      )}
                    </View>
                  )}
                </Marker>
              ),
            )}
          {mapReady &&
            activeRest &&
            markerZoom > 11 &&
            !(activeRest.customStopDetails && onMarkerPress) && (
              <Marker
                id="rest-info"
                anchor="bottom"
                lngLat={[activeRest.longitude, activeRest.latitude]}
                onPress={() => setSelectedRest(null)}
              >
                <View style={{ paddingBottom: 52 }}>
                  <View
                    style={{
                      width: 205,
                      padding: 10,
                      borderRadius: 12,
                      backgroundColor: colors.white,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <Text style={{ fontWeight: '700', color: colors.primary }}>
                      Điểm dừng {activeRest.label}
                    </Text>
                    {activeRest.title ? <Text numberOfLines={2}>{activeRest.title}</Text> : null}
                    {activeRest.detail ? (
                      <Text numberOfLines={2} style={{ color: colors.textSecondary }}>
                        {activeRest.detail}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </Marker>
            )}
          {mapReady && Platform.OS === 'android' && gps.position && (
            <Marker id="user-position" lngLat={[gps.position.longitude, gps.position.latitude]}>
              <AndroidRouteMarker role="user" />
            </Marker>
          )}
        </Map>
      )}
      {Platform.OS === 'android' && showMapControls && (locationEnabled || isRouteRecenter) && (
        <View
          cssInterop={false}
          style={[styles.locationControls, { top: (controlsTopInset ?? 0) + 8 }]}
        >
          <Pressable
            cssInterop={false}
            accessibilityRole="button"
            accessibilityLabel={
              isRouteRecenter
                ? 'Về toàn bộ lộ trình'
                : !gps.canAskAgain || gps.status === 'disabled'
                  ? 'Mở cài đặt định vị'
                  : 'Về vị trí hiện tại của bạn'
            }
            accessibilityState={
              isRouteRecenter
                ? undefined
                : { busy: gps.status === 'locating', selected: followingUser }
            }
            onPress={() => {
              void handleLocate().catch(() => {});
            }}
            style={({ pressed }) => [
              styles.zoomButton,
              !isRouteRecenter && followingUser && styles.followingButton,
              pressed &&
                (!isRouteRecenter && followingUser
                  ? styles.followingPressedButton
                  : styles.pressedButton),
            ]}
          >
            {!isRouteRecenter && (!gps.canAskAgain || gps.status === 'disabled') ? (
              <Settings size={22} color={followingUser ? colors.white : colors.primary} />
            ) : !isRouteRecenter && gps.status === 'locating' ? (
              <ActivityIndicator
                size="small"
                color={followingUser ? colors.white : colors.primary}
              />
            ) : (
              <LocateFixed
                size={22}
                color={!isRouteRecenter && followingUser ? colors.white : colors.primary}
              />
            )}
          </Pressable>
          {!isRouteRecenter && gps.errorMessage && (
            <Text cssInterop={false} accessibilityRole="alert" style={styles.locationError}>
              {gps.errorMessage}
            </Text>
          )}
        </View>
      )}

      {!mapReady && !mapError && (
        <View style={[styles.overlay, styles.centered]}>
          <ActivityIndicator color={mapColors.route} />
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
    backgroundColor: colors.border,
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
    color: mapColors.territoryText,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followingButton: { backgroundColor: colors.primary },
  pressedButton: { backgroundColor: colors.primarySoft, transform: [{ scale: 0.94 }] },
  followingPressedButton: { opacity: 0.85, transform: [{ scale: 0.94 }] },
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
    borderColor: colors.surface,
  },
});

export const GoongMapLibreMap = React.memo(GoongMapLibreMapInner);
