import React from 'react';
import { Alert, Linking, Modal, Text, TouchableOpacity, View } from 'react-native';
import { Phone } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';

const EMERGENCY_NUMBER = '113';

async function dialEmergency() {
  try {
    await Linking.openURL(`tel:${EMERGENCY_NUMBER}`);
  } catch {
    Alert.alert('Không mở được ứng dụng gọi', `Vui lòng tự gọi ${EMERGENCY_NUMBER}.`);
  }
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function SosModal({ visible, onClose }: Props) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center bg-black/50 px-5">
        <View className="bg-surface rounded-3xl p-5">
          <Text accessibilityRole="header" className="text-xl font-bold text-danger">
            Hỗ trợ khẩn cấp
          </Text>
          <View className="bg-warning-soft rounded-xl p-3 mt-3">
            <Text accessibilityRole="alert" className="text-sm font-semibold text-warning-text">
              Ứng dụng chưa hỗ trợ gửi SMS, ghi âm hoặc báo khẩn cấp cho quản trị viên. Nếu nguy
              cấp, hãy gọi {EMERGENCY_NUMBER}.
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => void dialEmergency()}
            accessibilityRole="button"
            accessibilityLabel={`Gọi ${EMERGENCY_NUMBER}`}
            className="min-h-14 rounded-2xl bg-danger flex-row items-center justify-center mt-5"
          >
            <Icon icon={Phone} size="md" tone="on-primary" />
            <Text className="text-white font-bold text-lg ml-2">Gọi {EMERGENCY_NUMBER}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onClose}
            accessibilityRole="button"
            className="min-h-11 items-center justify-center mt-2"
          >
            <Text className="text-ink font-semibold">Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
