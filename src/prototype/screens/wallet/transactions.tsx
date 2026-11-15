// SRS #26 Transaction History — adapted from Grab "points activity" on Mobbin:
// info card on top, dark pill toggle (Tiền vào / Tiền ra), plain rows with amount on the right.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Info } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Card } from '../../kit/primitives';
import { TRANSACTIONS, formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

const TABS = ['Tiền vào', 'Tiền ra'] as const;

export function TransactionsScreen() {
  const go = useGo();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Tiền vào');
  const items = TRANSACTIONS.filter((item) =>
    tab === 'Tiền vào' ? item.amount > 0 : item.amount < 0,
  );

  return (
    <ProtoScreen
      title="Lịch sử giao dịch"
      background="bg-surface"
      right={<Text className="text-sm font-bold text-ink px-3">{formatVnd(450000)}</Text>}
    >
      <Card className="flex-row items-start bg-primary-soft border-primary-soft">
        <Icon icon={Info} size="md" tone="primary" />
        <View className="flex-1 ml-2">
          <Text className="text-sm font-bold text-primary-strong">Tiền chuyến được giữ 24 giờ</Text>
          <Text className="text-xs text-primary-strong/80 mt-0.5">
            Khoản trả cho chuyến đi được chuyển cho tài xế 24 giờ sau khi hoàn thành nếu không có
            khiếu nại.
          </Text>
        </View>
      </Card>

      <View className="flex-row justify-center mt-4 mb-2">
        {TABS.map((option) => (
          <Pressable
            key={option}
            onPress={() => setTab(option)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === option }}
            className={`px-5 min-h-[40px] justify-center rounded-full mx-1 ${
              tab === option ? 'bg-primary-strong' : 'bg-primary-soft'
            }`}
          >
            <Text
              className={`text-sm font-semibold ${tab === option ? 'text-on-primary' : 'text-primary-strong'}`}
            >
              {option}
            </Text>
          </Pressable>
        ))}
      </View>

      {items.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => go('receipt-detail')}
          className="flex-row items-center py-3 min-h-[60px] border-b border-neutral-100"
        >
          <View className="flex-1">
            <Text className="text-[15px] text-ink">{item.title}</Text>
            <Text className="text-xs text-muted mt-0.5">
              {item.group} lúc {item.date}
              {item.status === 'Thành công' ? '' : ` · ${item.status}`}
            </Text>
          </View>
          <Text className="text-[15px] font-bold text-ink">
            {item.amount > 0 ? '+' : ''}
            {formatVnd(item.amount)}
          </Text>
        </Pressable>
      ))}
    </ProtoScreen>
  );
}
