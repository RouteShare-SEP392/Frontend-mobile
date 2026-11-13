// B9 Review Invitation — shown after verified alighting; "Để sau" keeps it in booking detail (3.2.29 AF-1).
import React from 'react';
import { Text, View } from 'react-native';
import { CircleCheckBig } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ModalFrame } from '../../kit/layout';
import { Button, KeyValue } from '../../kit/primitives';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function ReviewInviteModal() {
  const go = useGo();
  return (
    <ModalFrame title="Bạn đã đến nơi" position="center">
      <View className="items-center mb-3">
        <CircleCheckBig size={48} color={colors.primary} />
        <Text className="text-sm text-muted text-center mt-2">
          Chuyến đi với Nguyễn Minh Khoa đã hoàn tất. Cảm ơn bạn đã đi chung!
        </Text>
      </View>
      <View className="bg-gray-50 rounded-xl p-3 mb-4">
        <KeyValue label="Chi phí đã chốt" value={formatVnd(29183)} strong />
      </View>
      <Button label="Đánh giá tài xế" onPress={() => go('rate-driver', 'replace')} />
      <Button
        label="Để sau"
        variant="ghost"
        className="mt-2"
        onPress={() => go('home', 'replace')}
      />
    </ModalFrame>
  );
}
