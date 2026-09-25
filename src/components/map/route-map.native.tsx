import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useComputedRoute } from '@/hooks/use-computed-route';
import { DEFAULT_ROUTE, HCMC_REGION, MapLocation } from '@/constants/map-locations';
import { MAP_VIEW_BASE_PROPS } from '@/constants/map-tiles';
import { routeMapStyles as styles } from '@/components/map/route-map.styles';
import { MapZoomControls } from '@/components/map/map-zoom-controls';
import { MapboxTileLayer } from '@/components/map/mapbox-tile-layer';
import { VietnamTerritoryMarkers } from '@/components/map/vietnam-territory-markers';

interface Props {
  height?: number;
  origin?: MapLocation;
  destination?: MapLocation;
  showDetailTags?: boolean;
  interactive?: boolean;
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
  height = 260,
  origin = DEFAULT_ROUTE.origin,
  destination = DEFAULT_ROUTE.destination,
  showDetailTags = false,
  interactive = true,
}: Props) {
  const mapRef = useRef<MapView>(null);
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

  const initialRegion = useMemo(() => regionFromPoints(fitPoints), [fitPoints]);

  useEffect(() => {
    if (!mapRef.current || fitPoints.length < 2) return;
    mapRef.current.fitToCoordinates(fitPoints, {
      // The route info card (tagRow) sits over the bottom of the map when
      // showDetailTags is on — pad that edge extra so it never covers the
      // destination marker.
      edgePadding: { top: 48, right: 48, bottom: showDetailTags ? 110 : 48, left: 48 },
      animated: true,
    });
  }, [
    origin.latitude,
    origin.longitude,
    destination.latitude,
    destination.longitude,
    polyline.length,
    showDetailTags,
  ]);

  return (
    <View style={[styles.container, { height }]}>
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
          strokeColor="#059669"
          strokeWidth={5}
          lineCap="round"
          lineJoin="round"
        />
        <Marker
          coordinate={{ latitude: origin.latitude, longitude: origin.longitude }}
          title={origin.label}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={styles.originMarker} />
        </Marker>
        <Marker
          coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
          title={destination.label}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={styles.destinationMarker} />
        </Marker>
      </MapView>

      {interactive && <MapZoomControls mapRef={mapRef} />}

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color="#059669" />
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

      <Text style={styles.attribution}>© Mapbox · Route: Mapbox</Text>
    </View>
  );
}
