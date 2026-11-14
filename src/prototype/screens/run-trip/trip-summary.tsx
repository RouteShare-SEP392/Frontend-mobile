// SRS #47 Trip Summary — distance, passengers, total shared cost, payment status; Complete trip.
import React from 'react';
import { Text, View } from 'react-native';
import { CircleCheckBig } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, KeyValue, SectionTitle, Stat } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { PASSENGERS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

export function TripSummaryScreen() {
  const go = useGo();
  const riders = PASSENGERS.filter((p) => p.status !== 'PENDING');
  const total = riders.reduce((sum, p) => sum + p.fare, 0);
  return (
    <ProtoScreen
      title="Tổng kết chuyến"
      footer={<Button onPress={() => go('rate-passengers')}>Hoàn tất & đánh giá khách</Button>}
    >
      <View className="items-center py-4">
        <Icon icon={CircleCheckBig} size="2xl" tone="primary" />
        <Text className="text-xl font-bold text-ink mt-2">Đã trả khách cuối cùng</Text>
        <Text className="text-sm text-muted">T2 16/11 · 07:05 – 07:51</Text>
      </View>
      <Card className="flex-row p-0">
        <Stat label="Quãng đường" value="18,9 km" />
        <Stat label="Hành khách" value={`${riders.length}`} />
        <Stat label="Thời gian" value="46 phút" />
      </Card>
      <SectionTitle title="Thanh toán theo khách" />
      <Card>
        {riders.map((rider, index) => (
          <View key={rider.id} className="flex-row items-center py-2">
            <Text className="flex-1 text-sm text-ink">{rider.name}</Text>
            <Text className="text-sm font-semibold text-ink mr-2">{formatVnd(rider.fare)}</Text>
            <Badge
              label={index === 0 ? 'Đã thu' : 'Chưa thu'}
              tone={index === 0 ? 'success' : 'warning'}
            />
          </View>
        ))}
      </Card>
      <SectionTitle title="Quyết toán" />
      <Card>
        <KeyValue label="Tổng chi phí chia sẻ" value={formatVnd(total)} />
        <KeyValue label="Phí nền tảng (10%)" value={`-${formatVnd(Math.round(total * 0.1))}`} />
        <KeyValue label="Bạn nhận" value={formatVnd(Math.round(total * 0.9))} strong />
      </Card>
    </ProtoScreen>
  );
}
