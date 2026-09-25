import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';

import { MapLocation } from '@/constants/map-locations';

interface Props {
  visible: boolean;
  title: string;
  initialLocation?: MapLocation;
  onClose: () => void;
  onConfirm: (location: MapLocation) => void;
}

/** Web fallback — full map picker requires Expo Go on mobile */
export function MapPickerModal({ visible, title, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color="#1A1F1C" />
            </TouchableOpacity>
          </View>
          <Text style={styles.body}>
            Bản đồ tương tác chỉ hỗ trợ trên Expo Go (iOS/Android). Mở app trên điện thoại để chọn
            điểm trên bản đồ.
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.btn}>
            <Text style={styles.btnText}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: '700', color: '#1A1F1C', flex: 1, marginRight: 8 },
  body: { fontSize: 13, color: '#5B6660', lineHeight: 20, marginBottom: 16 },
  btn: {
    backgroundColor: '#1F5C45',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700' },
});
