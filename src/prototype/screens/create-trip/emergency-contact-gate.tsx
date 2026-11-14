// B29 Emergency Contact Gate — at least one contact before creating/joining a trip (BR-07, 3.2.32 AF-3).
import React from 'react';
import { Text, View } from 'react-native';
import { Phone } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ModalFrame } from '../../kit/layout';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function EmergencyContactGateModal() {
  const go = useGo();
  return (
    <ModalFrame title="Thêm liên hệ khẩn cấp" position="center">
      <View className="items-center mb-4">
        <View className="w-16 h-16 rounded-full bg-danger-soft items-center justify-center">
          <Icon icon={Phone} size="xl" tone="danger" />
        </View>
        <Text className="text-sm text-muted text-center mt-3">
          Để đảm bảo an toàn, bạn cần ít nhất 1 liên hệ khẩn cấp trước khi đăng hoặc đặt chuyến. Sau
          khi thêm, bạn sẽ quay lại đúng bước đang làm.
        </Text>
      </View>
      <Button onPress={() => go('emergency-contacts')}>Thêm liên hệ ngay</Button>
      <Button variant="outline" className="mt-2" onPress={() => go('driver-trip-detail')}>
        Để sau
      </Button>
    </ModalFrame>
  );
}
