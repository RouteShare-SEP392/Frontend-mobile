import { Pressable, Text, View } from 'react-native';
import { PaymentMethodIcon } from '@/components/fare-breakdown/payment-method-icon';
import type { BookingPreviewApi } from '@/types/booking-api';

const coins = (amount: string | bigint) => `${BigInt(amount).toLocaleString('vi-VN')} xu`;

export function BookingWalletPayment({
  quote,
  selected,
  changed,
  shortfall,
  disabled,
  onSelect,
  onOpenWallet,
}: {
  quote?: BookingPreviewApi['walletQuote'];
  selected: boolean;
  changed: boolean;
  shortfall: bigint;
  disabled: boolean;
  onSelect: (selected: boolean) => void;
  onOpenWallet: () => void;
}) {
  if (!quote && !selected) return null;
  return (
    <View className="gap-2 rounded-2xl border border-border bg-surface p-3">
      <Text className="font-bold text-ink">Phương thức thanh toán</Text>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel="Tiền mặt"
        accessibilityState={{ checked: !selected, disabled }}
        disabled={disabled}
        onPress={() => onSelect(false)}
        className="min-h-11 flex-row items-center gap-2"
      >
        <PaymentMethodIcon method="CASH" />
        <Text className="flex-1 text-ink">Tiền mặt</Text>
        {!selected && <Text className="font-bold text-primary">✓</Text>}
      </Pressable>
      {quote && (
        <Pressable
          accessibilityRole="radio"
          accessibilityLabel="Ví RouteShare"
          accessibilityHint={`Số dư khả dụng ${coins(quote.availableVnd)}`}
          accessibilityState={{ checked: selected && !changed, disabled }}
          disabled={disabled}
          onPress={() => onSelect(true)}
          className="min-h-11 flex-row items-center gap-2"
        >
          <PaymentMethodIcon method="WALLET" />
          <View className="flex-1">
            <Text className="font-bold text-ink">Ví RouteShare</Text>
            <Text className="text-muted">Khả dụng {coins(quote.availableVnd)}</Text>
          </View>
          {selected && !changed && <Text className="font-bold text-primary">✓</Text>}
        </Pressable>
      )}
      {selected && changed && (
        <Text className="text-danger">Báo giá ví đã thay đổi. Vui lòng chọn lại phương thức.</Text>
      )}
      {selected && quote && !changed && (
        <View className="gap-1 rounded-xl bg-surface-muted p-3">
          <Text className="font-bold text-ink">Tạm giữ ngay {coins(quote.maximumVnd)}</Text>
          <Text className="text-muted">
            Chốt tiền khi bạn xuống xe. Xu dư sẽ về số dư khả dụng.
          </Text>
          {shortfall > 0n && (
            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              onPress={onOpenWallet}
              className="min-h-11 justify-center"
            >
              <Text className="font-bold text-primary">Mở ví · Cần thêm {coins(shortfall)}</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}
