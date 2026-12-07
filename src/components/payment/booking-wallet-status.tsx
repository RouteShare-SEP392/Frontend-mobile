import { WalletCoin } from './wallet-movement-icon';
import { Badge } from '@/components/ui/primitives';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';
import { Alert, Pressable, Text, View } from 'react-native';
import { PaymentMethodIcon } from '@/components/fare-breakdown/payment-method-icon';
import type { BookingApi } from '@/types/booking-api';

const SWITCH_TO_CASH = gql`
  mutation SwitchBookingWalletToCash($id: ID!) {
    switchBookingWalletToCash(id: $id)
  }
`;

export function BookingWalletStatus({
  booking,
  refresh,
}: {
  booking: BookingApi;
  refresh: () => Promise<unknown>;
}) {
  const [change, { loading }] = useMutation(SWITCH_TO_CASH);
  const paid = booking.receiptMethod === 'WALLET';
  const held = booking.walletHeldVnd;
  if (held == null && !paid) return null;
  const canChange =
    held != null && !booking.boardedAt && ['PENDING', 'CONFIRMED'].includes(booking.status);
  const released = booking.walletReleasedVnd;
  const switchPayment = () => {
    Alert.alert('Đổi sang tiền mặt?', 'Xu đang tạm giữ sẽ trở về số dư khả dụng.', [
      { text: 'Quay lại', style: 'cancel' },
      {
        text: 'Đổi sang tiền mặt',
        onPress: async () => {
          try {
            await change({ variables: { id: booking.id } });
            await refresh();
          } catch {
            Alert.alert('Chưa cập nhật được phương thức', 'Vui lòng tải lại đặt chỗ để kiểm tra.');
          }
        },
      },
    ]);
  };
  return (
    <View className="mb-4 gap-2 rounded-2xl border border-border p-3">
      <View className="flex-row flex-wrap items-center gap-2">
        <PaymentMethodIcon method="WALLET" />
        <Text className="grow font-bold text-ink">Ví RouteShare</Text>
        <Badge
          tone={paid ? 'success' : 'warning'}
          label={paid ? 'Đã thanh toán' : 'Đang tạm giữ'}
        />
      </View>
      {held != null && (
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text className="text-muted">Khoản đang giữ</Text>
          <View
            className="flex-row items-center gap-1"
            accessible
            accessibilityLabel={`${BigInt(held).toLocaleString('vi-VN')} xu`}
          >
            <Text className="font-semibold text-ink">{BigInt(held).toLocaleString('vi-VN')}</Text>
            <WalletCoin size={16} />
          </View>
        </View>
      )}
      {released != null && BigInt(released) > 0n && (
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text className="text-muted">Đã trả lại ví</Text>
          <View
            className="flex-row items-center gap-1"
            accessible
            accessibilityLabel={`${BigInt(released).toLocaleString('vi-VN')} xu`}
          >
            <Text className="font-semibold text-success">
              +{BigInt(released).toLocaleString('vi-VN')}
            </Text>
            <WalletCoin size={16} />
          </View>
        </View>
      )}
      {canChange && (
        <Pressable
          accessibilityRole="button"
          disabled={loading}
          onPress={switchPayment}
          className="min-h-11 justify-center"
        >
          <Text className="font-semibold text-primary">Đổi sang tiền mặt</Text>
        </Pressable>
      )}
    </View>
  );
}
