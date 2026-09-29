import React, { useCallback, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useLazyQuery } from '@apollo/client/react';
import { X, Check } from 'lucide-react-native';

import { GoongInteractiveMap } from '@/components/map/goong-interactive-map';
import { MapLocation } from '@/constants/map-locations';
import { REVERSE_GEOCODE } from '@/graphql/queries/geocoding.queries';

interface Props {
  visible: boolean;
  title: string;
  initialLocation?: MapLocation;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
}

export function MapPickerModal({ visible, title, initialLocation, onClose, onConfirm }: Props) {
  const [pin, setPin] = useState<MapLocation | null>(initialLocation ?? null);
  const [resolving, setResolving] = useState(false);
  const [reverseGeocode] = useLazyQuery<any>(REVERSE_GEOCODE, { fetchPolicy: 'network-only' });

  const handleMapPress = useCallback(
    async (latitude: number, longitude: number) => {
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

  const handleConfirm = () => {
    if (pin) onConfirm(pin);
    onClose();
  };

  const center = pin ?? initialLocation ?? { latitude: 10.8231, longitude: 106.6297, label: '' };
  const markers = pin
    ? [{ latitude: pin.latitude, longitude: pin.longitude, color: '#059669', label: pin.label }]
    : [];

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <X size={22} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={!pin || resolving}
            style={[styles.iconBtn, (!pin || resolving) && styles.disabled]}
          >
            <Check size={22} color="#059669" />
          </TouchableOpacity>
        </View>

        <GoongInteractiveMap
          style={styles.mapFlex}
          center={center}
          zoom={13}
          markers={markers}
          interactive
          onMapPress={handleMapPress}
        />

        <View style={styles.footer}>
          {resolving ? (
            <ActivityIndicator color="#059669" />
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
  title: { fontSize: 16, fontWeight: '700', color: '#111827', flex: 1, textAlign: 'center' },
  mapFlex: { flex: 1 },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    minHeight: 56,
    justifyContent: 'center',
  },
  footerText: { fontSize: 13, color: '#374151', textAlign: 'center' },
});
