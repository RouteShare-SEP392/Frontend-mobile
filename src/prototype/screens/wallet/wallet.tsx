// SRS #24 Wallet (3.2.22) — adapted from Grab "Finance" on Mobbin: coloured header,
// horizontally scrolling balance cards, chip actions, payment-method CTA, recent transactions.
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowDownToLine, ArrowLeft, History, Landmark, Plus, Settings } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

import { MockBanner } from '../../kit/layout';
import { Card, SectionTitle } from '../../kit/primitives';
import { TRANSACTIONS, formatVnd } from '../../mock/data';
import { useGo, type PrototypeScreenId } from '../../navigation';
import { TransactionList } from './transaction-list';

const CARDS = [
  { title: 'Ví RouteShare', value: 450000, note: 'Số dư khả dụng', target: 'transactions' },
  { title: 'Đang giữ', value: 42000, note: 'Cho chuyến 16/11', target: 'receipts' },
  { title: 'Thu nhập tài xế', value: 91800, note: 'Chờ quyết toán', target: 'earnings' },
] as const;

const ACTIONS: { label: string; icon: typeof Plus; target: PrototypeScreenId }[] = [
  { label: 'Nạp tiền', icon: Plus, target: 'top-up' },
  { label: 'Rút tiền', icon: ArrowDownToLine, target: 'withdraw' },
  { label: 'Lịch sử', icon: History, target: 'transactions' },
];

export function WalletScreen() {
  const go = useGo();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-surface" style={{ paddingTop: insets.top }}>
      <MockBanner />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="bg-primary px-4 pt-2 pb-16">
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : go('home'))}
              accessibilityLabel="Quay lại"
              className="w-11 h-11 items-center justify-center -ml-3"
            >
              <Icon icon={ArrowLeft} size="lg" tone="on-primary" />
            </Pressable>
            <Pressable
              accessibilityLabel="Cài đặt ví"
              className="w-11 h-11 rounded-full bg-surface/15 items-center justify-center"
            >
              <Icon icon={Settings} size="md" tone="on-primary" />
            </Pressable>
          </View>
          <Text className="text-3xl font-bold text-on-primary">Ví</Text>
          <Text className="text-sm text-on-primary/80 mt-1">
            Thanh toán chuyến đi và nhận chi phí chia sẻ ở một nơi
          </Text>
        </View>

        {/* Horizontally scrolling balance cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="-mt-12"
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          {CARDS.map((card, index) => (
            <Pressable
              key={card.title}
              onPress={() => go(card.target)}
              className={`w-44 h-32 rounded-2xl p-4 mr-3 border ${
                index === 0 ? 'bg-accent border-accent' : 'bg-surface border-neutral-100'
              }`}
            >
              <Text className="text-sm text-ink">{card.title}</Text>
              <Text className="text-xl font-bold text-ink mt-1">{formatVnd(card.value)}</Text>
              <Text className="text-xs text-muted mt-auto">{card.note}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View className="px-4">
          <Pressable
            onPress={() => go('withdraw')}
            className="flex-row items-center bg-primary rounded-2xl px-4 py-3 mt-4"
          >
            <Icon icon={Landmark} size="md" tone="on-primary" />
            <View className="ml-3 flex-1">
              <Text className="text-[15px] font-bold text-on-primary">Liên kết ngân hàng</Text>
              <Text className="text-xs text-on-primary/80">
                Để rút số dư và nhận chi phí chia sẻ
              </Text>
            </View>
          </Pressable>

          {/* Chip actions (Grab "Top up / Scan to Pay") */}
          <View className="flex-row mt-3">
            {ACTIONS.map(({ label, icon, target }) => (
              <Pressable
                key={label}
                onPress={() => go(target)}
                accessibilityRole="button"
                className="flex-row items-center border border-neutral-200 rounded-xl px-3 min-h-[44px] mr-2"
              >
                <Icon icon={icon} size="sm" tone="primary" />
                <Text className="text-sm font-semibold text-ink ml-1.5">{label}</Text>
              </Pressable>
            ))}
          </View>

          <SectionTitle
            title="Giao dịch gần đây"
            action={
              <Pressable onPress={() => go('transactions')}>
                <Text className="text-sm font-semibold text-primary">Xem tất cả</Text>
              </Pressable>
            }
          />
          <Card className="py-0">
            <TransactionList
              items={TRANSACTIONS.slice(0, 3)}
              onPressItem={() => go('receipt-detail')}
            />
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}
