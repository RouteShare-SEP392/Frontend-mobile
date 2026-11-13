// SRS #25 Top Up (UC-21) — adapted from Grab "Top-Up" on Mobbin: current-balance card,
// then a plain list of amounts (amount left, amount charged right), gateway, result.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowRight, CircleCheckBig, Wallet } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Button, Card, ListRow, Radio, SectionTitle } from '../../kit/primitives';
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
        footer={<Button label="Về ví" onPress={() => go('wallet', 'replace')} />}
      >
        <View className="items-center py-12">
          <CircleCheckBig size={64} color={colors.primary} />
          <Text className="text-2xl font-bold text-ink mt-4">Nạp tiền thành công</Text>
          <Text className="text-3xl font-bold text-brand-700 mt-2">+{formatVnd(amount)}</Text>
          <Text className="text-sm text-muted mt-2">Qua {gateway} · Mã GD 8812736</Text>
        </View>
      </ProtoScreen>
    );
  }

  return (
    <ProtoScreen
      title="Nạp tiền vào ví"
      background="bg-white"
      footer={
        <Button
          label={amount ? `Nạp ${formatVnd(amount)} qua ${gateway}` : 'Chọn số tiền nạp'}
          disabled={!amount}
          onPress={() => setDone(true)}
        />
      }
    >
      {/* Current-balance card */}
      <View className="bg-accent/40 rounded-2xl p-4">
        <View className="flex-row items-center">
          <View className="flex-1">
            <Text className="text-xs text-ink">Số dư hiện tại</Text>
            <Text className="text-2xl font-bold text-ink mt-0.5">{formatVnd(450000)}</Text>
          </View>
          <View className="w-14 h-14 rounded-2xl bg-brand-700 items-center justify-center">
            <Wallet size={26} color={colors.accent} />
          </View>
        </View>
        <View className="h-px bg-brand-900/10 my-3" />
        <Pressable className="flex-row items-center">
          <Text className="text-sm font-semibold text-blue-700">Đổi nguồn tiền</Text>
          <ArrowRight size={14} color="#1d4ed8" style={{ marginLeft: 4 }} />
        </Pressable>
      </View>

      <Text className="text-lg font-bold text-ink mt-6 mb-1">Chọn số tiền nạp</Text>
      {AMOUNTS.map((value) => (
        <Pressable
          key={value}
          onPress={() => setAmount(value)}
          accessibilityRole="button"
          accessibilityState={{ selected: amount === value }}
          className={`flex-row items-center min-h-[52px] border-b border-gray-100 ${
            amount === value ? 'bg-brand-50 -mx-4 px-4' : ''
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
