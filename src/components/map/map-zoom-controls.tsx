import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Plus, Minus } from 'lucide-react-native';
import MapView from 'react-native-maps';

interface Props {
  mapRef?: React.RefObject<MapView | null>;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
}

export function MapZoomControls({ mapRef, onZoomIn, onZoomOut }: Props) {
  const adjustZoom = async (delta: number) => {
    if (delta > 0 && onZoomIn) {
      onZoomIn();
      return;
    }
    if (delta < 0 && onZoomOut) {
      onZoomOut();
      return;
    }

    const map = mapRef?.current;
    if (!map) return;

    try {
      const camera = await map.getCamera();
      const nextZoom = Math.min(19, Math.max(4, (camera.zoom ?? 12) + delta));
      map.animateCamera({ ...camera, zoom: nextZoom }, { duration: 200 });
    } catch {
      // Fallback for platforms without getCamera
    }
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      <TouchableOpacity style={styles.btn} onPress={() => adjustZoom(1)} activeOpacity={0.8}>
        <Plus size={18} color="#1A1F1C" />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.btnBottom]}
        onPress={() => adjustZoom(-1)}
        activeOpacity={0.8}
      >
        <Minus size={18} color="#1A1F1C" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 12,
    top: 12,
    zIndex: 10,
  },
  btn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  btnBottom: {
    marginTop: 8,
  },
});
