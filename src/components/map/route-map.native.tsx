import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Modal,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Maximize2, ChevronLeft } from 'lucide-react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { WebView } from 'react-native-webview';
import { useComputedRoute } from '@/hooks/use-computed-route';
import { DEFAULT_ROUTE, HCMC_REGION, MapLocation } from '@/constants/map-locations';
import { getMapboxAccessToken, MAP_VIEW_BASE_PROPS } from '@/constants/map-tiles';
import { routeMapStyles as styles } from '@/components/map/route-map.styles';
import { MapZoomControls } from '@/components/map/map-zoom-controls';
import { MapboxTileLayer } from '@/components/map/mapbox-tile-layer';
import { VietnamTerritoryMarkers } from '@/components/map/vietnam-territory-markers';
import { generateRouteMapHtml } from '@/components/map/leaflet-html';

interface Props {
  height?: number;
  style?: StyleProp<ViewStyle>;
  origin?: MapLocation;
  destination?: MapLocation;
  showDetailTags?: boolean;
  interactive?: boolean;
  /** Extra room at the top/bottom when UI (overlays, bottom sheets) covers part of the map. */
  fitPadding?: { top?: number; bottom?: number };
  allowFullscreen?: boolean;
}

/**
 * Region that shows `points` inside the visible band of a map of `height`
 * whose top/bottom are covered by UI. Computed directly instead of relying on
 * fitToCoordinates' edgePadding, which did not keep the route out from under
 * the results bottom sheet.
 */
function regionForVisibleBand(
  points: { latitude: number; longitude: number }[],
  height: number,
  padTop: number,
  padBottom: number,
) {
  const base = regionFromPoints(points);
  const band = Math.max(height - padTop - padBottom, height * 0.2);
  const latSpan = base.latitudeDelta / 1.5;
  const latitudeDelta = Math.max((latSpan * 1.3 * height) / band, 0.02);
  // Screen offset of the band's centre from the map's centre (positive = below).
  const offset = (padTop - padBottom) / 2;
  return {
    latitude: base.latitude + (offset / height) * latitudeDelta,
    longitude: base.longitude,
    latitudeDelta,
    longitudeDelta: Math.max((base.longitudeDelta / 1.5) * 1.3, 0.02),
  };
}

function regionFromPoints(points: { latitude: number; longitude: number }[]) {
  if (points.length === 0) return HCMC_REGION;

  const lats = points.map((p) => p.latitude);
  const lngs = points.map((p) => p.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.04),
    longitudeDelta: Math.max((maxLng - minLng) * 1.5, 0.04),
  };
}

export function RouteMap({
  height,
  style,
  origin = DEFAULT_ROUTE.origin,
  destination = DEFAULT_ROUTE.destination,
  showDetailTags = false,
  interactive = true,
  fitPadding,
  allowFullscreen = true,
}: Props) {
  const mapRef = useRef<MapView>(null);
  const webViewRef = useRef<WebView>(null);
  const fullscreenMapRef = useRef<MapView>(null);
  const fullscreenWebViewRef = useRef<WebView>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const token = getMapboxAccessToken();
  const { loading, polyline, distanceMeters, durationSeconds, isEstimated } = useComputedRoute(
    origin,
    destination,
  );

  const fitPoints = useMemo(
    () => [
      { latitude: origin.latitude, longitude: origin.longitude },
      ...polyline,
      { latitude: destination.latitude, longitude: destination.longitude },
    ],
    [origin, destination, polyline],
  );

  const padTop = fitPadding?.top;
  const padBottom = fitPadding?.bottom;
  const effectiveHeight = height ?? 260;
  const bandRegion = useMemo(
    () =>
      padTop !== undefined || padBottom !== undefined
        ? regionForVisibleBand(fitPoints, effectiveHeight, padTop ?? 48, padBottom ?? 48)
        : null,
    [fitPoints, effectiveHeight, padTop, padBottom],
  );
  const initialRegion = useMemo(
    () => bandRegion ?? regionFromPoints(fitPoints),
    [bandRegion, fitPoints],
  );

  const routeHtml = useMemo(() => {
    if (Platform.OS !== 'android') return '';
    return generateRouteMapHtml({
      origin,
      destination,
      polyline,
      token,
      interactive,
      padTop: padTop ?? 48,
      padBottom: padBottom ?? (showDetailTags ? 110 : 48),
    });
  }, [origin, destination, polyline, token, interactive, padTop, padBottom, showDetailTags]);

  const fullscreenRouteHtml = useMemo(() => {
    if (Platform.OS !== 'android') return '';
    return generateRouteMapHtml({
      origin,
      destination,
      polyline,
      token,
      interactive: true,
      padTop: 32,
      padBottom: 32,
    });
  }, [origin, destination, polyline, token]);

  useEffect(() => {
    if (Platform.OS === 'android') return;
    if (!mapRef.current || fitPoints.length < 2) return;
    if (bandRegion) {
      mapRef.current.animateToRegion(bandRegion, 300);
      return;
    }
    mapRef.current.fitToCoordinates(fitPoints, {
      // The route info card (tagRow) sits over the bottom of the map when
      // showDetailTags is on — pad that edge extra so it never covers the
      // destination marker.
      edgePadding: {
        top: fitPadding?.top ?? 48,
        right: 48,
        bottom: fitPadding?.bottom ?? (showDetailTags ? 110 : 48),
        left: 48,
      },
      animated: true,
    });
  }, [
    origin.latitude,
    origin.longitude,
    destination.latitude,
    destination.longitude,
    polyline.length,
    showDetailTags,
    bandRegion,
    fitPadding?.bottom,
    fitPadding?.top,
    fitPoints,
  ]);

  return (
    <View style={[styles.container, height !== undefined ? { height } : { flex: 1 }, style]}>
      {Platform.OS === 'android' ? (
        <WebView
          ref={webViewRef}
          style={StyleSheet.absoluteFill as object}
          originWhitelist={['*']}
          source={{ html: routeHtml }}
          scrollEnabled={false}
          javaScriptEnabled
          domStorageEnabled
          overScrollMode="never"
        />
      ) : (
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill as object}
          initialRegion={initialRegion}
          {...MAP_VIEW_BASE_PROPS}
          showsUserLocation
          showsCompass={interactive}
          zoomEnabled={interactive}
          scrollEnabled={interactive}
          rotateEnabled={interactive}
          pitchEnabled={false}
          toolbarEnabled={false}
        >
          <MapboxTileLayer />
          <VietnamTerritoryMarkers />
          <Polyline
            coordinates={polyline}
            strokeColor="#1F5C45"
            strokeWidth={5}
            lineCap="round"
            lineJoin="round"
            zIndex={5}
          />
          <Marker
            coordinate={{ latitude: origin.latitude, longitude: origin.longitude }}
            title={origin.label}
            anchor={{ x: 0.5, y: 1.0 }}
            zIndex={10}
          >
            <View style={styles.originMarker}>
              <View style={styles.markerBadgeOrigin}>
                <Text style={styles.markerBadgeText}>Điểm đón</Text>
              </View>
              <View style={styles.originPin}>
                <View style={styles.originPinInner} />
              </View>
              <View style={styles.pinTipOrigin} />
            </View>
          </Marker>
          <Marker
            coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
            title={destination.label}
            anchor={{ x: 0.5, y: 1.0 }}
            zIndex={10}
          >
            <View style={styles.destinationMarker}>
              <View style={styles.markerBadgeDest}>
                <Text style={styles.markerBadgeText}>Điểm trả</Text>
              </View>
              <View style={styles.destPin}>
                <View style={styles.destPinInner} />
              </View>
              <View style={styles.pinTipDest} />
            </View>
          </Marker>
        </MapView>
      )}

      {interactive && (
        <MapZoomControls
          mapRef={mapRef}
          onZoomIn={() => {
            if (Platform.OS === 'android') {
              webViewRef.current?.injectJavaScript('window.zoomIn && window.zoomIn(); true;');
            }
          }}
          onZoomOut={() => {
            if (Platform.OS === 'android') {
              webViewRef.current?.injectJavaScript('window.zoomOut && window.zoomOut(); true;');
            }
          }}
        />
      )}

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color="#1F5C45" />
        </View>
      )}

      {showDetailTags && (
        <View style={styles.tagRow}>
          <Text style={styles.tag}>{origin.label}</Text>
          <Text style={styles.tagMuted}>
            → {destination.label} · {isEstimated ? '≈' : ''}
            {(distanceMeters / 1000).toFixed(1)} km · {isEstimated ? '≈' : ''}
            {Math.max(1, Math.round(durationSeconds / 60))} phút
            {isEstimated ? ' (ước tính)' : ''}
          </Text>
        </View>
      )}

      {allowFullscreen && interactive && (
        <TouchableOpacity
          style={styles.expandBtn}
          onPress={() => setIsFullscreen(true)}
          activeOpacity={0.8}
          accessibilityLabel="Xem toàn màn hình"
        >
          <Maximize2 size={16} color="#1F5C45" />
        </TouchableOpacity>
      )}

      <Text style={styles.attribution}>© Mapbox · Route: Mapbox</Text>

      {allowFullscreen && (
        <Modal
          visible={isFullscreen}
          animationType="slide"
          onRequestClose={() => setIsFullscreen(false)}
        >
          <SafeAreaView style={styles.fullscreenModal} edges={['top', 'bottom']}>
            <View style={styles.fullscreenHeader}>
              <TouchableOpacity
                style={styles.fullscreenBackBtn}
                onPress={() => setIsFullscreen(false)}
                activeOpacity={0.8}
              >
                <ChevronLeft size={24} color="#1A1F1C" />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.fullscreenTitle} numberOfLines={1}>
                  {origin.label || 'Điểm đón'} → {destination.label || 'Điểm đến'}
                </Text>
                <Text style={styles.fullscreenSubtitle}>
                  {isEstimated ? '≈' : ''}
                  {(distanceMeters / 1000).toFixed(1)} km · {isEstimated ? '≈' : ''}
                  {Math.max(1, Math.round(durationSeconds / 60))} phút
                </Text>
              </View>
            </View>

            <View style={{ flex: 1, position: 'relative' }}>
              {Platform.OS === 'android' ? (
                <WebView
                  ref={fullscreenWebViewRef}
                  style={StyleSheet.absoluteFill as object}
                  originWhitelist={['*']}
                  source={{ html: fullscreenRouteHtml }}
                  scrollEnabled={false}
                  javaScriptEnabled
                  domStorageEnabled
                  overScrollMode="never"
                />
              ) : (
                <MapView
                  ref={fullscreenMapRef}
                  style={StyleSheet.absoluteFill as object}
                  initialRegion={initialRegion}
                  {...MAP_VIEW_BASE_PROPS}
                  showsUserLocation
                  showsCompass
                  zoomEnabled
                  scrollEnabled
                  rotateEnabled
                  pitchEnabled={false}
                  toolbarEnabled={false}
                >
                  <MapboxTileLayer />
                  <VietnamTerritoryMarkers />
                  <Polyline
                    coordinates={polyline}
                    strokeColor="#1F5C45"
                    strokeWidth={5}
                    lineCap="round"
                    lineJoin="round"
                    zIndex={5}
                  />
                  <Marker
                    coordinate={{ latitude: origin.latitude, longitude: origin.longitude }}
                    title={origin.label}
                    anchor={{ x: 0.5, y: 1.0 }}
                    zIndex={10}
                  >
                    <View style={styles.originMarker}>
                      <View style={styles.markerBadgeOrigin}>
                        <Text style={styles.markerBadgeText}>Điểm đón</Text>
                      </View>
                      <View style={styles.originPin}>
                        <View style={styles.originPinInner} />
                      </View>
                      <View style={styles.pinTipOrigin} />
                    </View>
                  </Marker>
                  <Marker
                    coordinate={{
                      latitude: destination.latitude,
                      longitude: destination.longitude,
                    }}
                    title={destination.label}
                    anchor={{ x: 0.5, y: 1.0 }}
                    zIndex={10}
                  >
                    <View style={styles.destinationMarker}>
                      <View style={styles.markerBadgeDest}>
                        <Text style={styles.markerBadgeText}>Điểm trả</Text>
                      </View>
                      <View style={styles.destPin}>
                        <View style={styles.destPinInner} />
                      </View>
                      <View style={styles.pinTipDest} />
                    </View>
                  </Marker>
                </MapView>
              )}

              <MapZoomControls
                mapRef={fullscreenMapRef}
                onZoomIn={() => {
                  if (Platform.OS === 'android') {
                    fullscreenWebViewRef.current?.injectJavaScript(
                      'window.zoomIn && window.zoomIn(); true;',
                    );
                  }
                }}
                onZoomOut={() => {
                  if (Platform.OS === 'android') {
                    fullscreenWebViewRef.current?.injectJavaScript(
                      'window.zoomOut && window.zoomOut(); true;',
                    );
                  }
                }}
              />
            </View>
          </SafeAreaView>
        </Modal>
      )}
    </View>
  );
}
