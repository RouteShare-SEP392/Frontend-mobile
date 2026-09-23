import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Wallet, Plus, ArrowDownCircle, ArrowUpCircle } from 'lucide-react-native';

type TransactionStatus = 'PENDING' | 'HELD' | 'RELEASED' | 'REFUNDED' | 'FAILED';

interface WalletTransaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  status: TransactionStatus;
}

// Mock data — wallet/payment backend isn't wired up yet, this mirrors the
// conceptual states from ROUTESHARE_MASTER_CONTEXT.md §37 (Wallet/Payment Model).
const MOCK_BALANCE = 450000;

const MOCK_TRANSACTIONS: WalletTransaction[] = [
  {
    id: '1',
    title: 'Nạp tiền vào ví',
    date: '20/09/2026 · 09:12',
    amount: 200000,
    status: 'RELEASED',
  },
  {
    id: '2',
    title: 'Thanh toán chuyến FPT → Bến Thành',
    date: '19/09/2026 · 07:45',
    amount: -35000,
    status: 'HELD',
  },
  {
    id: '3',
    title: 'Hoàn tiền chuyến bị huỷ',
    date: '17/09/2026 · 18:30',
    amount: 25000,
    status: 'REFUNDED',
  },
  {
    id: '4',
    title: 'Thanh toán chuyến đi định kỳ',
    date: '15/09/2026 · 07:02',
    amount: -30000,
    status: 'RELEASED',
  },
  {
    id: '5',
    title: 'Nạp tiền vào ví',
    date: '10/09/2026 · 20:15',
    amount: 300000,
    status: 'FAILED',
  },
];

const STATUS_LABEL: Record<TransactionStatus, string> = {
  PENDING: 'Đang xử lý',
  HELD: 'Đang tạm giữ',
  RELEASED: 'Hoàn tất',
  REFUNDED: 'Đã hoàn tiền',
  FAILED: 'Thất bại',
};

const STATUS_BG: Record<TransactionStatus, string> = {
  PENDING: 'bg-amber-50',
  HELD: 'bg-blue-50',
  RELEASED: 'bg-emerald-50',
  REFUNDED: 'bg-purple-50',
  FAILED: 'bg-red-50',
};

const STATUS_TEXT: Record<TransactionStatus, string> = {
  PENDING: 'text-amber-700',
  HELD: 'text-blue-700',
  RELEASED: 'text-emerald-700',
  REFUNDED: 'text-purple-700',
  FAILED: 'text-red-700',
};

function formatCurrency(amount: number): string {
  const sign = amount > 0 ? '+' : '';
  return `${sign}${amount.toLocaleString('vi-VN')} đ`;
}

export default function WalletDetailScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'bottom']}>
      {/* Top App Bar */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center mr-2 active:bg-gray-100"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={22} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-900 flex-1">Chi tiết ví</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {/* Balance Card */}
        <View className="bg-emerald-600 rounded-3xl p-5 shadow-md shadow-emerald-600/20">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-xl bg-white/15 items-center justify-center mr-3">
              <Wallet size={20} color="#ffffff" />
            </View>
            <Text className="text-emerald-100 text-xs">Số dư ví RouteShare</Text>
          </View>
          <Text className="text-white text-3xl font-bold mt-3">
            {MOCK_BALANCE.toLocaleString('vi-VN')} đ
          </Text>

          <TouchableOpacity
            activeOpacity={0.8}
            className="flex-row items-center justify-center bg-white/15 rounded-2xl py-2.5 mt-4"
            accessibilityRole="button"
            accessibilityLabel="Nạp tiền vào ví"
          >
            <Plus size={16} color="#ffffff" />
            <Text className="text-white font-bold text-sm ml-1.5">Nạp tiền</Text>
          </TouchableOpacity>
        </View>

        {/* Transaction History */}
        <Text className="text-xs uppercase font-bold text-gray-400 tracking-wider mt-6 mb-2 px-1">
          Lịch sử giao dịch
        </Text>

        <View className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-8">
          {MOCK_TRANSACTIONS.map((tx, idx) => (
            <View
              key={tx.id}
              className={`flex-row items-center p-4 ${
                idx < MOCK_TRANSACTIONS.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <View
                className={`w-10 h-10 rounded-xl items-center justify-center mr-3 ${
                  tx.amount > 0 ? 'bg-emerald-50' : 'bg-red-50'
                }`}
              >
                {tx.amount > 0 ? (
                  <ArrowDownCircle size={18} color="#10b981" />
                ) : (
                  <ArrowUpCircle size={18} color="#ef4444" />
                )}
              </View>

              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-800" numberOfLines={1}>
                  {tx.title}
                </Text>
                <Text className="text-xs text-gray-400 mt-0.5">{tx.date}</Text>
                <View
                  className={`self-start px-2 py-0.5 rounded-full mt-1.5 ${STATUS_BG[tx.status]}`}
                >
                  <Text className={`text-[10px] font-bold ${STATUS_TEXT[tx.status]}`}>
                    {STATUS_LABEL[tx.status]}
                  </Text>
                </View>
              </View>

              <Text
                className={`text-sm font-bold ml-2 ${
                  tx.amount > 0 ? 'text-emerald-600' : 'text-gray-900'
                }`}
              >
                {formatCurrency(tx.amount)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
