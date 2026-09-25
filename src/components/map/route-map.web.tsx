import React, { useEffect, useMemo, useRef } from 'react';

import { View, Text, ActivityIndicator } from 'react-native';

import Map, { Layer, Marker, Source, type MapRef } from 'react-map-gl/mapbox';

import 'mapbox-gl/dist/mapbox-gl.css';

import { useComputedRoute } from '@/hooks/use-computed-route';

import { DEFAULT_ROUTE, MapLocation } from '@/constants/map-locations';

import { getMapboxAccessToken, MAPBOX_STYLE_URL } from '@/constants/map-tiles';

import { routeMapStyles as styles } from '@/components/map/route-map.styles';
import { VietnamTerritoryMarkers } from '@/components/map/vietnam-territory-markers';

interface Props {
  height?: number;

  origin?: MapLocation;

  destination?: MapLocation;

  showDetailTags?: boolean;

  interactive?: boolean;

  /** Extra room at the bottom when UI covers part of the map (top is not supported on web). */
  fitPadding?: { top?: number; bottom?: number };
}

function FitBounds({
  mapRef,
  coords,

  extraBottomPadding = 0,
}: {
  mapRef: React.RefObject<MapRef | null>;
  coords: [number, number][];

  extraBottomPadding?: number;
}) {
  const lastBoundsKey = useRef<string>('');

  useEffect(() => {
    if (!mapRef.current || coords.length < 2) return;

    const lngs = coords.map((c) => c[0]);
    const lats = coords.map((c) => c[1]);
    const minLng = Math.min(...lngs);
    const minLat = Math.min(...lats);
    const maxLng = Math.max(...lngs);
    const maxLat = Math.max(...lats);

    const boundsKey = `${minLng.toFixed(5)},${minLat.toFixed(5)},${maxLng.toFixed(5)},${maxLat.toFixed(5)},${extraBottomPadding}`;
    if (lastBoundsKey.current === boundsKey) return;
    lastBoundsKey.current = boundsKey;

    try {
      mapRef.current.fitBounds(
        [
          [minLng, minLat],
          [maxLng, maxLat],
        ],
        {
          // The route info card sits over the bottom of the map when
          // showDetailTags is on — pad that edge extra so it never covers
          // the destination marker.
          padding: { top: 48, right: 48, bottom: 48 + extraBottomPadding, left: 48 },
          duration: 400,
          maxZoom: 15,
        },
      );
    } catch {
      // Map may be unmounting
    }
  }, [coords, mapRef, extraBottomPadding]);

  return null;
}

export function RouteMap({
  height = 260,

  origin = DEFAULT_ROUTE.origin,

  destination = DEFAULT_ROUTE.destination,

  showDetailTags = false,

  interactive = true,

  fitPadding,
}: Props) {
  const mapRef = useRef<MapRef>(null);

  const token = getMapboxAccessToken();

  const { loading, polyline, distanceMeters, durationSeconds, isEstimated } = useComputedRoute(
    origin,

    destination,
  );

  const routeCoords = useMemo<[number, number][]>(
    () => polyline.map((p) => [p.longitude, p.latitude]),

    [polyline],
  );

  const originLng = origin?.longitude;
  const originLat = origin?.latitude;
  const destLng = destination?.longitude;
  const destLat = destination?.latitude;

  const fitCoords = useMemo<[number, number][]>(() => {
    const coords: [number, number][] = [];
    if (typeof originLng === 'number' && typeof originLat === 'number') {
      coords.push([originLng, originLat]);
    }
    coords.push(...routeCoords);
    if (typeof destLng === 'number' && typeof destLat === 'number') {
      coords.push([destLng, destLat]);
    }
    return coords;
  }, [originLng, originLat, destLng, destLat, routeCoords]);

  const routeGeoJson = useMemo(
    () => ({
      type: 'Feature' as const,
      properties: {},
      geometry: {
        type: 'LineString' as const,
        coordinates:
          routeCoords.length > 1
            ? routeCoords
            : typeof originLng === 'number' &&
                typeof originLat === 'number' &&
                typeof destLng === 'number' &&
                typeof destLat === 'number'
              ? [
                  [originLng, originLat],
                  [destLng, destLat],
                ]
              : [],
      },
    }),
    [routeCoords, originLng, originLat, destLng, destLat],
  );

  if (!token) {
    return (
      <View style={[styles.container, { height, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={styles.tagMuted}>Thiếu EXPO_PUBLIC_MAPBOX_TOKEN</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.webContainer, { height }]}>
      <Map
        ref={mapRef}

        mapboxAccessToken={token}

        mapStyle={MAPBOX_STYLE_URL}

        initialViewState={{
          longitude: (origin.longitude + destination.longitude) / 2,

          latitude: (origin.latitude + destination.latitude) / 2,

          zoom: 11,
        }}

        style={{ width: '100%', height: '100%' }}

        scrollZoom={interactive}

        dragPan={interactive}

        doubleClickZoom={interactive}

        touchZoomRotate={interactive}

        attributionControl
      >
        <Source id="route" type="geojson" data={routeGeoJson}>
          <Layer
            id="route-line"

            type="line"

            paint={{ 'line-color': '#1F5C45', 'line-width': 5, 'line-opacity': 0.9 }}

            layout={{ 'line-cap': 'round', 'line-join': 'round' }}
          />
        </Source>

        <Marker longitude={origin.longitude} latitude={origin.latitude} anchor="center">
          <div
            style={{
              width: 16,

              height: 16,

              borderRadius: 8,

              background: '#1F5C45',

              border: '2px solid #fff',

              boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
            }}
          />
        </Marker>

        <Marker longitude={destination.longitude} latitude={destination.latitude} anchor="center">
          <div
            style={{
              width: 16,

              height: 16,

              borderRadius: 3,

              background: '#C8F25A',

              border: '2px solid #143D2E',

              boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
            }}
          />
        </Marker>

        <VietnamTerritoryMarkers />
        <FitBounds
          mapRef={mapRef}
          coords={fitCoords}
          extraBottomPadding={
            (fitPadding?.bottom ? fitPadding.bottom - 48 : 0) + (showDetailTags ? 62 : 0)
          }
        />
      </Map>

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

      <Text style={styles.attribution}>© Mapbox © OpenStreetMap</Text>
    </View>
  );
}
