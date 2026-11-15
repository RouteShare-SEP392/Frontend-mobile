// SRS #17 Fare Breakdown — per-segment cost split by actual co-riders (3.2.20).
import React from 'react';
import { Text, View } from 'react-native';
import { Info } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, KeyValue, SectionTitle } from '../../kit/primitives';
import { formatVnd } from '../../mock/data';

const SEGMENTS = [
  { from: 'Ngã tư Thủ Đức', to: 'Cầu Sài Gòn', km: 6.1, riders: 1, cost: 20740 },
  { from: 'Cầu Sài Gòn', to: 'Thảo Điền', km: 2.3, riders: 2, cost: 3910 },
  { from: 'Thảo Điền', to: 'Chợ Bến Thành', km: 4.0, riders: 3, cost: 4533 },
];

export function FareBreakdownScreen() {
  const total = SEGMENTS.reduce((sum, segment) => sum + segment.cost, 0);
  return (
    <ProtoScreen title="Chi tiết chi phí" subtitle="Ngã tư Thủ Đức → Chợ Bến Thành">
      <Card className="items-center">
        <Badge label="Ước tính" tone="warning" />
        <Text className="text-3xl font-bold text-ink mt-2">{formatVnd(total)}</Text>
        <Text className="text-sm text-muted mt-1">Tối đa bạn phải trả: {formatVnd(42000)}</Text>
      </Card>

      <SectionTitle title="Theo từng chặng" />
      {SEGMENTS.map((segment, index) => (
        <Card key={segment.from} className="mb-2">
          <View className="flex-row justify-between">
            <Text className="text-sm font-semibold text-ink flex-1">
              {index + 1}. {segment.from} → {segment.to}
            </Text>
            <Text className="text-sm font-bold text-ink">{formatVnd(segment.cost)}</Text>
          </View>
          <Text className="text-xs text-muted mt-1">
            {segment.km} km × 3.400 đ/km ÷ {segment.riders} người đi cùng
          </Text>
        </Card>
      ))}

      <SectionTitle title="Tổng hợp" />
      <Card>
        <KeyValue label="Quãng đường của bạn" value="12,4 km" />
        <KeyValue label="Đơn giá chia sẻ (tài xế đặt)" value="3.400 đ/km" />
        <KeyValue label="Tổng phải trả" value={formatVnd(total)} strong />
      </Card>
      <View className="flex-row bg-info-soft rounded-xl p-3 mt-4">
        <Icon icon={Info} size="sm" tone="info" />
        <Text className="flex-1 text-xs text-info-strong ml-2">
          Chi phí mỗi chặng chia đều cho hành khách thực tế trên chặng đó, không tính tài xế. Phí
          nền tảng được trừ vào phần tài xế nhận, không cộng vào chi phí của bạn.
        </Text>
      </View>
    </ProtoScreen>
  );
}
