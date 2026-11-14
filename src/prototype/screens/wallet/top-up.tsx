// SRS #25 Top Up (UC-21) — adapted from Grab "Top-Up" on Mobbin: current-balance card,
// then a plain list of amounts (amount left, amount charged right), gateway, result.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { CircleCheckBig, Wallet } from '@/prototype/icon-styles/solid-icons';
import { Icon } from '@/components/ui/icon';

import { ProtoScreen } from '../../kit/layout';
import { Card, ListRow, Radio, SectionTitle } from '../../kit/primitives';
import { Button } from '@/components/ui/button';
import { formatVnd } from '../../mock/data';
import { useGo } from '../../navigation';

const AMOUNTS = [50000, 100000, 200000, 300000, 500000, 1000000];

export function TopUpScreen() {
  const go = useGo();
  const [amount, setAmount] = useState<number | null>(null);
  const [gateway, setGateway] = useState<'VNPay' | 'MoMo'>('MoMo');
  const [done, setDone] = useState(false);

  if (done && amount) {
    return (
      <ProtoScreen
        title="Kết quả nạp tiền"
        footer={<Button onPress={() => go('wallet', 'replace')}>Về ví</Button>}
      >
        <View className="items-center py-12">
          <Icon icon={CircleCheckBig} size="3xl" tone="primary" />
          <Text className="text-2xl font-bold text-ink mt-4">Nạp tiền thành công</Text>
          <Text className="text-3xl font-bold text-primary mt-2">+{formatVnd(amount)}</Text>
          <Text className="text-sm text-muted mt-2">Qua {gateway} · Mã GD 8812736</Text>
        </View>
      </ProtoScreen>
    );
  }

  return (
    <ProtoScreen
      title="Nạp tiền vào ví"
      background="bg-surface"
      footer={
        <Button disabled={!amount} onPress={() => setDone(true)}>
          {amount ? `Nạp ${formatVnd(amount)} qua ${gateway}` : 'Chọn số tiền nạp'}
        </Button>
      }
    >
      {/* Current-balance card */}
      <View className="bg-accent/40 rounded-2xl p-4">
        <View className="flex-row items-center">
          <View className="flex-1">
            <Text className="text-xs text-ink">Số dư hiện tại</Text>
            <Text className="text-2xl font-bold text-ink mt-0.5">{formatVnd(450000)}</Text>
          </View>
          <View className="w-14 h-14 rounded-2xl bg-primary items-center justify-center">
            <Icon icon={Wallet} size="xl" tone="accent" />
          </View>
        </View>
        <View className="h-px bg-primary-strong/10 my-3" />
        <Pressable className="flex-row items-center">
          <Text className="text-sm font-semibold text-info-strong">Đổi nguồn tiền</Text>
          <Icon icon={ArrowRight} size="xs" tone="info-strong" style={{ marginLeft: 4 }} />
        </Pressable>
      </View>

      <Text className="text-lg font-bold text-ink mt-6 mb-1">Chọn số tiền nạp</Text>
      {AMOUNTS.map((value) => (
        <Pressable
          key={value}
          onPress={() => setAmount(value)}
          accessibilityRole="button"
          accessibilityState={{ selected: amount === value }}
          className={`flex-row items-center min-h-[52px] border-b border-neutral-100 ${
            amount === value ? 'bg-primary-soft -mx-4 px-4' : ''
          }`}
        >
          <Text className="flex-1 text-[15px] text-ink">Nạp {formatVnd(value)}</Text>
          <Text className="text-[15px] font-bold text-ink">{formatVnd(value)}</Text>
        </Pressable>
      ))}
      <Text className="text-xs text-muted mt-2">Miễn phí nạp tiền.</Text>

      <SectionTitle title="Cổng thanh toán" />
      <Card className="py-1">
        {(['MoMo', 'VNPay'] as const).map((item) => (
          <ListRow
            key={item}
            title={item}
            subtitle={item === 'MoMo' ? 'Ví điện tử MoMo' : 'Thẻ ATM / QR ngân hàng'}
            onPress={() => setGateway(item)}
            right={<Radio on={gateway === item} />}
          />
        ))}
      </Card>
    </ProtoScreen>
  );
}
