// SRS #46 Drop-off Confirmation — finalizes the passenger fare immediately (3.2.26).
import React from 'react';
import { Text, View } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { mapColors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Card, KeyValue } from '../../kit/primitives';
import { PersonRow } from '../../kit/composites';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function DropoffScreen() {
  const go = useGo();
  return (
    <ProtoScreen
      title="Trả khách"
      footer={<Button label="Xác nhận đã trả khách" onPress={() => go('mark-paid')} />}
    >
      <Card>
        <PersonRow name="Phạm Gia Huy" caption="Lên xe 07:16 tại Ngã tư Thủ Đức" />
      </Card>
      <Card className="mt-3">
        <View className="flex-row items-center">
          <MapPin size={20} color={mapColors.dropoff} fill={mapColors.dropoff} />
          <View className="ml-2 flex-1">
            <Text className="text-[15px] font-semibold text-ink">Chợ Bến Thành</Text>
            <Text className="text-xs text-muted">Bạn đang cách điểm trả 40 m</Text>
          </View>
        </View>
      </Card>
      <Card className="mt-3">
        <KeyValue label="Quãng đường" value="12,4 km" />
        <KeyValue label="Chi phí chốt" value={formatVnd(29183)} strong />
        <Text className="text-xs text-muted mt-1">
          Hành khách nhận thông báo số tiền ngay khi bạn xác nhận. Việc thu tiền được xác nhận
          riêng.
        </Text>
      </Card>
    </ProtoScreen>
  );
}
