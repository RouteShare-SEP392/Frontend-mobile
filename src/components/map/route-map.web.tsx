import React, { useMemo } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';

import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import { routeMapStyles as styles } from '@/components/map/route-map.styles';
import { getGoongMaptilesKey } from '@/constants/map-tiles';
import { DEFAULT_ROUTE, MapLocation } from '@/constants/map-locations';
import { useComputedRoute } from '@/hooks/use-computed-route';

interface Props {
  height?: number;
  origin?: MapLocation;
  destination?: MapLocation;
  showDetailTags?: boolean;
  interactive?: boolean;
}

export function RouteMap({
  height = 260,
  origin = DEFAULT_ROUTE.origin,
  destination = DEFAULT_ROUTE.destination,
  showDetailTags = false,
  interactive = true,
}: Props) {
  const { loading, polyline, distanceMeters, durationSeconds } = useComputedRoute(
    origin,
    destination,
  );

  const markers = useMemo(
    () => [
      {
        latitude: origin.latitude,
        longitude: origin.longitude,
        color: '#2563eb',
        label: origin.label,
      },
      {
        latitude: destination.latitude,
        longitude: destination.longitude,
        color: '#f97316',
        label: destination.label,
      },
    ],
    [origin, destination],
  );

  const center = useMemo(
    () => ({
      latitude: (origin.latitude + destination.latitude) / 2,
      longitude: (origin.longitude + destination.longitude) / 2,
    }),
    [origin, destination],
  );

  if (!getGoongMaptilesKey()) {
    return (
      <View style={[styles.container, { height, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={styles.tagMuted}>Thiếu EXPO_PUBLIC_GOONG_MAPTILES_KEY</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.webContainer, { height }]}>
      <GoongInteractiveMap
        height={height}
        center={center}
        zoom={11}
        markers={markers}
        polyline={polyline}
        interactive={interactive}
      />

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color="#059669" />
        </View>
      )}

      {showDetailTags && (
        <View style={styles.tagRow}>
          <Text style={styles.tag}>{origin.label}</Text>
          <Text style={styles.tagMuted}>
            → {destination.label} · {(distanceMeters / 1000).toFixed(1)} km ·{' '}
            {Math.max(1, Math.round(durationSeconds / 60))} phút
          </Text>
        </View>
      )}

      <Text style={styles.attribution}>© Goong.io · Bản đồ & tuyến đường Goong</Text>
    </View>
  );
}
