// SRS #24 Wallet — balance with Top Up / Withdraw / History shortcuts (3.2.22).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ArrowDownToLine, History, Plus } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { ProtoScreen } from '../../kit/layout';
import { Card, KeyValue, SectionTitle } from '../../kit/primitives';
import { TRANSACTIONS, formatVnd } from '../../mock/data';
import { useGo, type PrototypeScreenId } from '../../navigation';
import { TransactionList } from './transaction-list';

const ACTIONS: { label: string; Icon: typeof Plus; target: PrototypeScreenId }[] = [
  { label: 'Nạp tiền', Icon: Plus, target: 'top-up' },
  { label: 'Rút tiền', Icon: ArrowDownToLine, target: 'withdraw' },
  { label: 'Lịch sử', Icon: History, target: 'transactions' },
];

export function WalletScreen() {
  const go = useGo();
  return (
    <ProtoScreen title="Ví RouteShare">
      <View className="bg-brand-700 rounded-3xl p-5">
        <Text className="text-sm text-white/80">Số dư khả dụng</Text>
        <Text className="text-4xl font-bold text-white mt-1">{formatVnd(450000)}</Text>
        <Text className="text-xs text-white/70 mt-1">
          Đang giữ cho chuyến sắp tới: {formatVnd(42000)}
        </Text>
        <View className="flex-row mt-5">
          {ACTIONS.map(({ label, Icon, target }) => (
            <Pressable
              key={label}
              onPress={() => go(target)}
              accessibilityRole="button"
              className="flex-1 items-center bg-white/15 rounded-2xl py-3 mx-1"
            >
              <Icon size={20} color={colors.accent} />
              <Text className="text-xs font-semibold text-white mt-1">{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Card className="mt-4">
        <KeyValue label="Nạp trong tháng" value={formatVnd(400000)} />
        <KeyValue label="Đã chi cho chuyến đi" value={formatVnd(286000)} />
      </Card>
      <SectionTitle
        title="Giao dịch gần đây"
        action={
          <Pressable onPress={() => go('transactions')}>
            <Text className="text-sm font-semibold text-brand-700">Xem tất cả</Text>
          </Pressable>
        }
      />
      <Card className="py-0">
        <TransactionList
          items={TRANSACTIONS.slice(0, 3)}
          onPressItem={() => go('receipt-detail')}
        />
      </Card>
    </ProtoScreen>
  );
}
