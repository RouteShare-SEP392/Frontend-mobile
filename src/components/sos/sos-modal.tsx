import React from 'react';
import { Alert, Linking, Modal, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Phone } from '@/components/ui/solid-icons';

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
      <View className="flex-1 justify-center bg-ink/50 px-5">
        <View className="bg-surface rounded-3xl p-5">
          <Text accessibilityRole="header" className="text-xl font-bold text-danger">
            Hỗ trợ khẩn cấp
          </Text>
          <View className="bg-warning-soft rounded-xl p-3 mt-3">
            <Text accessibilityRole="alert" className="text-sm font-semibold text-warning-text">
              Nút bên dưới mở trình gọi với số {EMERGENCY_NUMBER}. Bạn cần bấm gọi trên điện thoại.
              RouteShare không gửi cảnh báo khẩn cấp.
            </Text>
          </View>
          <Button
            variant="danger"
            size="lg"
            fullWidth
            leftIcon={Phone}
            className="mt-5"
            accessibilityLabel={`Gọi ${EMERGENCY_NUMBER}`}
            onPress={() => void dialEmergency()}
          >
            Gọi {EMERGENCY_NUMBER}
          </Button>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            className="min-h-11 items-center justify-center mt-2"
          >
            <Text className="text-ink font-semibold">Đóng</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
