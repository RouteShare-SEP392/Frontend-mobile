import React from 'react';
import { Alert, Linking, Modal, Text, TouchableOpacity, View } from 'react-native';
import { Phone } from 'lucide-react-native';
import type { SosSmsStatus } from '@/hooks/use-sos-alert';

const EMERGENCY_NUMBER = '113';

function smsCopy(status: SosSmsStatus, count: number): string {
  if (status === 'sending') return `Đang gửi SMS kèm vị trí đến ${count} liên hệ...`;
  if (status === 'sent') return `Đã gửi SMS kèm vị trí đến ${count} liên hệ.`;
  if (status === 'failed') return 'Chưa gửi được SMS đến liên hệ khẩn cấp.';
  return 'Bạn chưa có liên hệ khẩn cấp nên không có SMS nào được gửi.';
}

async function dialEmergency() {
  try {
    await Linking.openURL(`tel:${EMERGENCY_NUMBER}`);
  } catch {
    Alert.alert('Không mở được ứng dụng gọi', `Vui lòng tự gọi ${EMERGENCY_NUMBER}.`);
  }
}

interface Props {
  visible: boolean;
  status: SosSmsStatus;
  recipientCount: number;
  secondsLeft: number;
  onRetry: () => void;
  onClose: () => void;
}

export function SosModal({
  visible,
  status,
  recipientCount,
  secondsLeft,
  onRetry,
  onClose,
}: Props) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center bg-black/50 px-5">
        <View className="bg-white rounded-3xl p-5">
          <Text accessibilityRole="header" className="text-xl font-bold text-red-700">
            SOS đã được kích hoạt
          </Text>
          <View className="bg-amber-50 rounded-xl p-3 mt-3">
            <Text accessibilityRole="alert" className="text-sm font-semibold text-amber-900">
              Bản mô phỏng: chưa có SMS, ghi âm hay cảnh báo nào được gửi đi. Nếu nguy cấp, hãy gọi
              ngay {EMERGENCY_NUMBER}.
            </Text>
          </View>
          <Text className="text-sm text-ink mt-4">{smsCopy(status, recipientCount)}</Text>
          {status === 'failed' && (
            <TouchableOpacity
              onPress={onRetry}
              accessibilityRole="button"
              className="min-h-11 justify-center"
            >
              <Text className="text-brand-700 font-bold">Gửi lại SMS</Text>
            </TouchableOpacity>
          )}
          <Text className="text-sm text-ink mt-2">
            {secondsLeft > 0 ? `Đang ghi âm, còn ${secondsLeft} giây.` : 'Đã ghi âm xong 30 giây.'}
          </Text>
          <Text className="text-sm text-ink mt-2">
            Chuyến đi được báo khẩn cấp cho quản trị viên và nhật ký chuyến được khoá.
          </Text>
          <TouchableOpacity
            onPress={() => void dialEmergency()}
            accessibilityRole="button"
            accessibilityLabel={`Gọi ${EMERGENCY_NUMBER}`}
            className="min-h-14 rounded-2xl bg-red-600 flex-row items-center justify-center mt-5"
          >
            <Phone size={20} color="#ffffff" />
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
