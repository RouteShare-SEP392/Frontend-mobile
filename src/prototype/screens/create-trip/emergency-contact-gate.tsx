// B29 Emergency Contact Gate — at least one contact before creating/joining a trip (BR-07, 3.2.32 AF-3).
import React from 'react';
import { Text, View } from 'react-native';
import { Phone } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ModalFrame } from '../../kit/layout';
import { Button } from '../../kit/primitives';
import { useGo } from '../../navigation';

export function EmergencyContactGateModal() {
  const go = useGo();
  return (
    <ModalFrame title="Thêm liên hệ khẩn cấp" position="center">
      <View className="items-center mb-4">
        <View className="w-16 h-16 rounded-full bg-red-50 items-center justify-center">
          <Phone size={28} color={colors.danger} />
        </View>
        <Text className="text-sm text-muted text-center mt-3">
          Để đảm bảo an toàn, bạn cần ít nhất 1 liên hệ khẩn cấp trước khi đăng hoặc đặt chuyến. Sau
          khi thêm, bạn sẽ quay lại đúng bước đang làm.
        </Text>
      </View>
      <Button label="Thêm liên hệ ngay" onPress={() => go('emergency-contacts')} />
      <Button
        label="Để sau"
        variant="ghost"
        className="mt-2"
        onPress={() => go('driver-trip-detail')}
      />
    </ModalFrame>
  );
}
