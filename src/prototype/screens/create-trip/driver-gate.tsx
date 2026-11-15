// B30 Driver Required Gate — "Đăng chuyến" without approved driver rights (3.2.5 trigger).
import React from 'react';
import { Text, View } from 'react-native';
import { IdCard } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ModalFrame } from '../../kit/layout';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function DriverGateModal() {
  const go = useGo();
  return (
    <ModalFrame title="Trở thành tài xế" position="center">
      <View className="items-center mb-4">
        <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center">
          <Icon icon={IdCard} size="xl" tone="primary" />
        </View>
        <Text className="text-sm text-muted text-center mt-3">
          Bạn cần được duyệt hồ sơ tài xế (CCCD, bằng lái, cà-vẹt) và có ít nhất 1 xe đã duyệt để
          đăng chuyến.
        </Text>
      </View>
      <Button onPress={() => go('driver-registration')}>Nộp hồ sơ tài xế</Button>
      <Button variant="outline" className="mt-2" onPress={() => go('home', 'replace')}>
        Để sau
      </Button>
    </ModalFrame>
  );
}
