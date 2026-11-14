// B26 Vehicle Breakdown Report — onboard bookings waived; finalized debts kept (3.2.26 AF-2).
import React from 'react';
import { Text, View } from 'react-native';
import { Wrench } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, Field, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { useGo } from '../../navigation';

export function BreakdownScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Báo xe gặp sự cố"
      footer={
        <Button variant="danger" onPress={() => go('trip-summary', 'replace')}>
          Xác nhận dừng chuyến
        </Button>
      }
    >
      <View className="items-center py-4">
        <View className="w-16 h-16 rounded-full bg-danger-soft items-center justify-center">
          <Icon icon={Wrench} size="xl" tone="danger" />
        </View>
        <Text className="text-sm text-muted text-center mt-3 px-4">
          Chuyến sẽ dừng tại vị trí hiện tại. Hành khách đang trên xe được miễn chi phí.
        </Text>
      </View>
      <SectionTitle title="Ảnh hưởng tới hành khách" />
      <Card>
        <View className="flex-row justify-between py-1.5">
          <Text className="text-sm text-ink">Phạm Gia Huy (trên xe)</Text>
          <Badge label="Miễn phí" tone="success" />
        </View>
        <View className="flex-row justify-between py-1.5">
          <Text className="text-sm text-ink">Võ Ngọc Anh (chưa đón)</Text>
          <Badge label="Hủy, không tính phí" tone="neutral" />
        </View>
        <View className="flex-row justify-between py-1.5">
          <Text className="text-sm text-ink">Đặng Tuấn Kiệt (đã xuống)</Text>
          <Badge label="Giữ chi phí đã chốt" tone="warning" />
        </View>
      </Card>
      <View className="mt-4">
        <Field label="Mô tả sự cố" multiline placeholder="Ví dụ: thủng lốp trên cầu Sài Gòn" />
      </View>
    </ProtoScreen>
  );
}
