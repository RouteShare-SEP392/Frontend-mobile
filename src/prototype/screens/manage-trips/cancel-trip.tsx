// SRS #41 Cancel Trip — reason + confirmation; booked passengers are notified (3.2.10).
import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Card, Field, ListRow, Radio, SectionTitle } from '../../kit/primitives';
import { useGo } from '../../navigation';

const REASONS = ['Có việc đột xuất', 'Xe gặp sự cố', 'Thay đổi lịch trình', 'Lý do khác'];

export function CancelTripScreen() {
  const go = useGo();
  const [reason, setReason] = useState(REASONS[0]);
  return (
    <ProtoScreen
      title="Hủy chuyến"
      footer={
        <>
          <Button
            label="Xác nhận hủy chuyến"
            variant="danger"
            onPress={() => go('my-trips', 'replace')}
          />
          <Button
            label="Giữ chuyến"
            variant="ghost"
            className="mt-2"
            onPress={() => go('driver-trip-detail', 'replace')}
          />
        </>
      }
    >
      <Card className="bg-red-50 border-red-100">
        <View className="flex-row">
          <TriangleAlert size={18} color={colors.danger} />
          <Text className="flex-1 text-sm text-red-600 ml-2">
            Chuyến có 2 hành khách đã xác nhận. Họ sẽ được thông báo và hoàn tiền. Trust Score của
            bạn sẽ bị trừ.
          </Text>
        </View>
      </Card>
      <SectionTitle title="Lý do hủy" />
      <Card className="py-1">
        {REASONS.map((item) => (
          <ListRow
            key={item}
            title={item}
            onPress={() => setReason(item)}
            right={<Radio on={reason === item} />}
          />
        ))}
      </Card>
      {reason === 'Lý do khác' ? (
        <View className="mt-3">
          <Field label="Mô tả" multiline />
        </View>
      ) : null}
    </ProtoScreen>
  );
}
