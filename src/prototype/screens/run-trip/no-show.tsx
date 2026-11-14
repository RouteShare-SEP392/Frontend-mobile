// SRS #45 Mark No-show — after ≥ 5 minutes waiting within range of the pickup (3.2.25 AF-1).
import React from 'react';
import { Text, View } from 'react-native';
import { Timer } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Card, Field, KeyValue } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { PersonRow } from '../../kit/composites';
import { useGo } from '../../navigation';

export function NoShowScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Báo hành khách vắng mặt"
      footer={
        <Button variant="danger" onPress={() => go('active-trip', 'replace')}>
          Xác nhận vắng mặt
        </Button>
      }
    >
      <Card>
        <PersonRow
          name="Võ Ngọc Anh"
          caption="Điểm đón Cầu Sài Gòn · hẹn 07:22"
          onCall={() => undefined}
        />
      </Card>
      <View className="items-center py-6">
        <Icon icon={Timer} size="xl" tone="warning" />
        <Text className="text-4xl font-bold text-ink mt-2">06:14</Text>
        <Text className="text-sm text-muted">đã chờ tại điểm đón</Text>
      </View>
      <Card>
        <KeyValue label="Khoảng cách tới điểm đón" value="35 m" />
        <KeyValue label="Thời gian chờ tối thiểu" value="5 phút ✓" />
      </Card>
      <View className="mt-4">
        <Field
          label="Ghi chú (không bắt buộc)"
          multiline
          placeholder="Đã gọi 2 lần không nghe máy"
        />
      </View>
      <Text className="text-xs text-muted">
        Hành khách mất quyền xem vị trí xe. Hệ thống ghi nhận vắng mặt, không tự kết luận lỗi.
      </Text>
    </ProtoScreen>
  );
}
