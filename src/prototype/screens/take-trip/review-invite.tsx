// B9 Review Invitation — shown after verified alighting; "Để sau" keeps it in booking detail (3.2.29 AF-1).
import React from 'react';
import { Text, View } from 'react-native';
import { CircleCheckBig } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ModalFrame } from '../../kit/layout';
import { KeyValue } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function ReviewInviteModal() {
  const go = useGo();
  return (
    <ModalFrame title="Bạn đã đến nơi" position="center">
      <View className="items-center mb-3">
        <Icon icon={CircleCheckBig} size="2xl" tone="primary" />
        <Text className="text-sm text-muted text-center mt-2">
          Chuyến đi với Nguyễn Minh Khoa đã hoàn tất. Cảm ơn bạn đã đi chung!
        </Text>
      </View>
      <View className="bg-neutral-50 rounded-xl p-3 mb-4">
        <KeyValue label="Chi phí đã chốt" value={formatVnd(29183)} strong />
      </View>
      <Button onPress={() => go('rate-driver', 'replace')}>Đánh giá tài xế</Button>
      <Button variant="outline" className="mt-2" onPress={() => go('home', 'replace')}>
        Để sau
      </Button>
    </ModalFrame>
  );
}
