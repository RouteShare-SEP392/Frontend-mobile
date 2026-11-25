import { useCallback } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Button } from '@/components/ui/button';
import { useDriverFeeWallet } from '@/hooks/use-driver-fees';
import { formatRecordedVnd } from '@/lib/cost-estimate';
import { PaymentCard } from '@/components/payment/payment-card';

export function DriverFeeCard() {
  const router = useRouter();
  const { data, refetch, loading, error } = useDriverFeeWallet();
  useFocusEffect(
    useCallback(() => {
      void refetch().catch(() => {});
    }, [refetch]),
  );
  const wallet = data?.myDriverFeeWallet;
  return (
    <View className="mb-4 gap-2">
      <PaymentCard
        label="Số dư phí nền tảng"
        amount={wallet ? formatRecordedVnd(Number(wallet.balance)) : undefined}
        detail={!wallet ? (loading ? 'Đang tải…' : 'Chưa tải được') : undefined}
      />
      {wallet?.effectiveAt && wallet.lowBalance ? (
        <Text className="text-warning-strong">
          {wallet.publishMode === 1 && Number(wallet.balance) <= 0
            ? 'Cần nạp trước khi đăng chuyến mới.'
            : 'Số dư thấp. Bạn có thể nạp thêm.'}
        </Text>
      ) : null}
      {wallet?.effectiveAt && Number(wallet.suggestedTopup) > 0 ? (
        <Text className="text-muted">
          Nạp bù đề nghị tháng này: {formatRecordedVnd(Number(wallet.suggestedTopup))}
        </Text>
      ) : null}
      <Button variant="secondary" onPress={() => router.push('/wallet-detail')}>
        Xem ví phí và nạp tiền
      </Button>
      {error && !wallet ? (
        <Button variant="ghost" onPress={() => void refetch().catch(() => {})}>
          Tải lại số dư
        </Button>
      ) : null}
    </View>
  );
}
