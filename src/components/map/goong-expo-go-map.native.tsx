import {
  STOP_LABEL_ZOOM,
  STOP_FOCUS_ZOOM,
  stopMapName,
  routeWidth,
  routeMarkerPresentation,
} from '@/lib/route-marker-presentation';
import { restMapOverlay } from '@/lib/rest-map-overlay';
import { AndroidRouteMarker } from './android-route-marker';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import MapView, {
  MapPressEvent,
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
} from 'react-native-maps';

import { GoongMapMarker, GoongMapProps } from '@/components/map/goong-map.types';
import { colors, mapColors } from '@/theme/colors';

interface Props {
  height?: number;
  center: { latitude: number; longitude: number };
  zoom?: number;
  accessLines?: GoongMapProps['accessLines'];
  contextPolyline?: { latitude: number; longitude: number }[];
  markers?: GoongMapMarker[];
  polyline?: { latitude: number; longitude: number }[];
  interactive?: boolean;
  onMarkerPress?: GoongMapProps['onMarkerPress'];
  onMapPress?: (latitude: number, longitude: number) => void;
  style?: ViewStyle;
}

const EMPTY_POINTS: NonNullable<Props['polyline']> = [];
const EMPTY_MARKERS: GoongMapMarker[] = [];

function regionFromCenter(center: { latitude: number; longitude: number }, zoom = 12): Region {
  const delta = 360 / 2 ** zoom;
  return {
    latitude: center.latitude,
    longitude: center.longitude,
    latitudeDelta: Math.max(delta, 0.02),
    longitudeDelta: Math.max(delta, 0.02),
  };
}

/** Google Maps fallback for Expo Go quick dev. */
export function GoongExpoGoMap({
  height,
  center,
  zoom = 12,
  markers: sourceMarkers = EMPTY_MARKERS,
  polyline = EMPTY_POINTS,
  contextPolyline = EMPTY_POINTS,
  accessLines: sourceLines,
  interactive = true,
  onMarkerPress,
  onMapPress,
  style,
}: Props) {
  const { markers, accessLines } = React.useMemo(
    () =>
      restMapOverlay(
        sourceMarkers,
        contextPolyline.length > 1 ? contextPolyline : polyline,
        sourceLines,
      ),
    [sourceMarkers, polyline, contextPolyline, sourceLines],
  );
  const mapRef = useRef<MapView>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [markerZoom, setMarkerZoom] = useState(zoom);
  const [mapReady, setMapReady] = useState(false);

  const fitPoints = useMemo(() => {
    const points = [
      ...contextPolyline,
      ...polyline,
      ...markers.map((m) => ({ latitude: m.latitude, longitude: m.longitude })),
    ];
    if (points.length > 0) return points;
    return [{ latitude: center.latitude, longitude: center.longitude }];
  }, [contextPolyline, polyline, markers, center.latitude, center.longitude]);

  const fitMap = useCallback(() => {
    if (!mapRef.current) return;

    if (fitPoints.length > 1) {
      mapRef.current.fitToCoordinates(fitPoints, {
        edgePadding: { top: 48, right: 48, bottom: 48, left: 48 },
        animated: false,
      });
      return;
    }

    mapRef.current.animateToRegion(
      regionFromCenter({ latitude: center.latitude, longitude: center.longitude }, zoom),
      0,
    );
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
        onPress={(e) => {
          setSelected(null);
          handlePress(e);
        }}
        onRegionChangeComplete={(region) => setMarkerZoom(Math.log2(360 / region.longitudeDelta))}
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
        {contextPolyline.length > 1 && (
          <Polyline
            coordinates={contextPolyline}
            strokeColor={mapColors.routeContext}
            strokeWidth={4}
          />
        )}
        {accessLines?.map((line, i) => (
          <Polyline
            key={i}
            coordinates={line}
            strokeColor={colors.textSecondary}
            strokeWidth={3}
            lineDashPattern={[4, 6]}
          />
        ))}
        {polyline.length > 1 && (
          <>
            <Polyline
              coordinates={polyline}
              strokeColor={colors.primary}
              strokeWidth={routeWidth(markerZoom) + 1}
              lineCap="round"
              lineJoin="round"
              zIndex={4}
            />
            <Polyline
              coordinates={polyline}
              strokeColor={mapColors.route}
              strokeWidth={routeWidth(markerZoom)}
              lineCap="round"
              lineJoin="round"
            />
          </>
        )}

        {markerZoom >= STOP_LABEL_ZOOM &&
          markers.map((marker, index) =>
            marker.variant === 'rest-dot' && marker.title && selected !== index ? (
              <Marker
                key={'name-' + (marker.id ?? index)}
                coordinate={marker}
                anchor={{ x: 0.5, y: 1 }}
                tappable={false}
              >
                <Text
                  numberOfLines={2}
                  style={{
                    maxWidth: 155,
                    paddingBottom: 10,
                    color: colors.text,
                    fontWeight: '600',
                    textShadowColor: colors.white,
                    textShadowRadius: 3,
                  }}
                >
                  {stopMapName(marker.title)}
                </Text>
              </Marker>
            ) : null,
          )}
        {markers.map((marker, index) =>
          marker.variant === 'rest-dot' && markerZoom <= 11 ? null : (
            <Marker
              key={`${marker.latitude}-${marker.longitude}-${index}`}
              coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
              title={marker.title}
              description={marker.detail}
              onPress={(event) => {
                event.stopPropagation();
                onMarkerPress?.(marker);
                setSelected(index);
                if (interactive && marker.variant === 'rest-dot')
                  mapRef.current?.animateToRegion(
                    {
                      latitude: marker.latitude,
                      longitude: marker.longitude,
                      latitudeDelta: 360 / 2 ** Math.max(markerZoom, STOP_FOCUS_ZOOM),
                      longitudeDelta: 360 / 2 ** Math.max(markerZoom, STOP_FOCUS_ZOOM),
                    },
                    350,
                  );
              }}
              pinColor={marker.color}
              anchor={{
                x: 0.5,
                y:
                  !marker.role && !marker.variant
                    ? 1
                    : routeMarkerPresentation(marker).anchor === 'bottom'
                      ? 1
                      : 0.5,
              }}
            >
              {(marker.role || marker.variant) && (
                <AndroidRouteMarker
                  {...marker}
                  selected={selected === index && marker.variant === 'rest-dot'}
                  mapZoom={markerZoom}
                  role={marker.role ?? 'waypoint'}
                />
              )}
            </Marker>
          ),
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: colors.border,
  },
});
