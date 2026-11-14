// B18 Receipts & Settlement History ("Lịch sử chi phí") — UC-20, 3.2.23.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Receipt } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Badge, Card, Segmented } from '../../kit/primitives';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

const ROWS = {
  'Hành khách': [
    { id: 'r1', title: 'Thủ Đức → Quận 1', date: '13/11 · 07:58', amount: 29183, status: 'Đã trả' },
    {
      id: 'r2',
      title: 'Quận 1 → Thủ Đức',
      date: '12/11 · 18:40',
      amount: 31500,
      status: 'Chưa thu',
    },
  ],
  'Tài xế': [
    {
      id: 'r3',
      title: 'Chuyến 12/11 · 3 khách',
      date: 'Quyết toán 13/11',
      amount: 91800,
      status: 'Đã quyết toán',
    },
    {
      id: 'r4',
      title: 'Chuyến 11/11 · 2 khách',
      date: 'Chờ hết hạn khiếu nại',
      amount: 64000,
      status: 'Đang giữ',
    },
  ],
};

export function ReceiptsScreen() {
  const go = useGo();
  const [role, setRole] = useState<keyof typeof ROWS>('Hành khách');
  return (
    <ProtoScreen title="Lịch sử chi phí">
      <Segmented
        options={Object.keys(ROWS)}
        value={role}
        onChange={(value) => setRole(value as keyof typeof ROWS)}
      />
      <View className="mt-4">
        {ROWS[role].map((row) => (
          <Pressable key={row.id} onPress={() => go('receipt-detail')} className="mb-2">
            <Card className="flex-row items-center">
              <Icon icon={Receipt} size="md" tone="primary" />
              <View className="flex-1 ml-3">
                <Text className="text-[15px] font-semibold text-ink">{row.title}</Text>
                <Text className="text-xs text-muted">{row.date}</Text>
              </View>
              <View className="items-end">
                <Text className="text-[15px] font-bold text-ink">{formatVnd(row.amount)}</Text>
                <Badge
                  label={row.status}
                  tone={row.status === 'Chưa thu' ? 'warning' : 'success'}
                />
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
    </ProtoScreen>
  );
}
