import React, { useCallback, useRef, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useLazyQuery } from '@apollo/client/react';
import { X, Check, LocateFixed } from 'lucide-react-native';
import * as Location from 'expo-location';

import { HCMC_REGION, MapLocation } from '@/constants/map-locations';
import { MAP_VIEW_BASE_PROPS } from '@/constants/map-tiles';
import { REVERSE_GEOCODE } from '@/graphql/queries/geocoding.queries';
import { MapZoomControls } from '@/components/map/map-zoom-controls';
import { MapboxTileLayer } from '@/components/map/mapbox-tile-layer';
import { VietnamTerritoryMarkers } from '@/components/map/vietnam-territory-markers';

interface Props {
  visible: boolean;
  title: string;
  initialLocation?: MapLocation;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
}

export function MapPickerModal({ visible, title, initialLocation, onClose, onConfirm }: Props) {
  const mapRef = useRef<MapView>(null);
  const [pin, setPin] = useState<MapLocation | null>(initialLocation ?? null);
  const [resolving, setResolving] = useState(false);
  const [reverseGeocode] = useLazyQuery<any>(REVERSE_GEOCODE, { fetchPolicy: 'network-only' });

  const initialRegion: Region = initialLocation
    ? {
        latitude: initialLocation.latitude,
        longitude: initialLocation.longitude,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08,
      }
    : HCMC_REGION;

  const handleMapPress = useCallback(
    async (event: { nativeEvent: { coordinate: { latitude: number; longitude: number } } }) => {
      const { latitude, longitude } = event.nativeEvent.coordinate;
      setPin({ label: 'Đang lấy địa chỉ...', latitude, longitude });
      setResolving(true);

      try {
        const { data } = await reverseGeocode({ variables: { latitude, longitude } });
        const place = data?.reverseGeocode;
        setPin({
          label:
            place?.shortLabel || place?.label || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          latitude,
          longitude,
        });
      } catch {
        setPin({
          label: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          latitude,
          longitude,
        });
      } finally {
        setResolving(false);
      }
    },
    [reverseGeocode],
  );

  const handleMyLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    const pos = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = pos.coords;
    mapRef.current?.animateToRegion(
      { latitude, longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 },
      400,
    );
    handleMapPress({ nativeEvent: { coordinate: { latitude, longitude } } });
  }, [handleMapPress]);

  const handleConfirm = () => {
    if (pin) onConfirm(pin);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <X size={22} color="#1A1F1C" />
          </TouchableOpacity>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={!pin || resolving}
            style={[styles.iconBtn, (!pin || resolving) && styles.disabled]}
          >
            <Check size={22} color="#1F5C45" />
          </TouchableOpacity>
        </View>

        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={initialRegion}
          {...MAP_VIEW_BASE_PROPS}
          onPress={handleMapPress}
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
          {pin && (
            <Marker
              coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
              title={pin.label}
              pinColor="#1F5C45"
            />
          )}
        </MapView>

        <MapZoomControls mapRef={mapRef} />

        <TouchableOpacity style={styles.locateBtn} onPress={handleMyLocation}>
          <LocateFixed size={20} color="#1F5C45" />
        </TouchableOpacity>

        <View style={styles.footer}>
          {resolving ? (
            <ActivityIndicator color="#1F5C45" />
          ) : (
            <Text style={styles.footerText} numberOfLines={2}>
              {pin?.label ?? 'Chạm vào bản đồ để chọn điểm'}
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  title: { fontSize: 16, fontWeight: '700', color: '#1A1F1C', flex: 1, textAlign: 'center' },
  map: { flex: 1 },
  locateBtn: {
    position: 'absolute',
    right: 16,
    bottom: 96,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    minHeight: 56,
    justifyContent: 'center',
  },
  footerText: { fontSize: 13, color: '#1A1F1C', textAlign: 'center' },
});
