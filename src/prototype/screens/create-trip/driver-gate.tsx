// B30 Driver Required Gate — "Đăng chuyến" without approved driver rights (3.2.5 trigger).
import React from 'react';
import { Text, View } from 'react-native';
import { IdCard } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ModalFrame } from '../../kit/layout';
import { Button } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function DriverGateModal() {
  const go = useGo();
  return (
    <ModalFrame title="Trở thành tài xế" position="center">
      <View className="items-center mb-4">
        <View className="w-16 h-16 rounded-full bg-brand-50 items-center justify-center">
          <IdCard size={28} color={colors.primary} />
        </View>
        <Text className="text-sm text-muted text-center mt-3">
          Bạn cần được duyệt hồ sơ tài xế (CCCD, bằng lái, cà-vẹt) và có ít nhất 1 xe đã duyệt để
          đăng chuyến.
        </Text>
      </View>
      <Button label="Nộp hồ sơ tài xế" onPress={() => go('driver-registration')} />
      <Button
        label="Để sau"
        variant="ghost"
        className="mt-2"
        onPress={() => go('home', 'replace')}
      />
    </ModalFrame>
  );
}
