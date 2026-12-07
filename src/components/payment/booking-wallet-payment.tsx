import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { CircleAlert, CircleCheck } from 'lucide-react-native';
import { PaymentMethodIcon } from '@/components/fare-breakdown/payment-method-icon';
import { Icon } from '@/components/ui/icon';
import { Card } from '@/components/ui/primitives';
import type { BookingPreviewApi } from '@/types/booking-api';
import { WalletCoin } from './wallet-movement-icon';

const walletAmount = (amount: string | bigint) =>
  String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const methodStyle = (checked: boolean) =>
  `min-h-12 flex-row items-center gap-3 rounded-xl border p-2 ${checked ? 'border-primary-border bg-primary-soft' : 'border-border bg-surface'}`;

function SelectionMark({ checked }: { checked: boolean }) {
  return checked ? (
    <Icon icon={CircleCheck} size="sm" tone="primary" />
  ) : (
    <View className="h-4 w-4 rounded-full border border-border" />
  );
}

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
  const [showHoldNote, setShowHoldNote] = useState(false);
  const walletChecked = selected && !changed;
  if (!quote && !selected) return null;
  return (
    <Card className="gap-2 p-3">
      <Text accessibilityRole="header" className="mb-1 font-bold text-ink">
        Phương thức thanh toán
      </Text>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel="Tiền mặt"
        accessibilityState={{ checked: !selected, disabled }}
        disabled={disabled}
        onPress={() => {
          setShowHoldNote(false);
          onSelect(false);
        }}
        className={methodStyle(!selected)}
      >
        <View className="h-9 w-9 items-center justify-center rounded-lg bg-surface-muted">
          <PaymentMethodIcon method="CASH" />
        </View>
        <Text className="flex-1 font-semibold text-ink">Tiền mặt</Text>
        <SelectionMark checked={!selected} />
      </Pressable>
      {quote && (
        <Pressable
          accessibilityRole="radio"
          accessibilityLabel="Ví RouteShare"
          accessibilityHint={`Số dư khả dụng ${walletAmount(quote.availableVnd)} xu`}
          accessibilityState={{ checked: walletChecked, disabled }}
          disabled={disabled}
          onPress={() => onSelect(true)}
          className={methodStyle(walletChecked)}
        >
          <View className="h-9 w-9 items-center justify-center rounded-lg bg-surface-muted">
            <PaymentMethodIcon method="WALLET" />
          </View>
          <View className="min-w-0 flex-1">
            <Text className="font-semibold text-ink">Ví RouteShare</Text>
            <View className="flex-row flex-wrap items-center gap-x-1">
              <Text className="text-sm text-muted">Khả dụng</Text>
              <View className="flex-row items-center gap-1">
                <Text className="text-sm font-semibold text-ink">
                  {walletAmount(quote.availableVnd)}
                </Text>
                <WalletCoin size={16} />
              </View>
            </View>
          </View>
          <SelectionMark checked={walletChecked} />
        </Pressable>
      )}
      {selected && changed && (
        <Text className="text-danger">Báo giá ví đã thay đổi. Vui lòng chọn lại phương thức.</Text>
      )}
      {walletChecked && quote && (
        <View className="rounded-xl bg-surface-muted px-3">
          <View className="flex-row items-center">
            <View
              accessible
              accessibilityLabel={`Tạm giữ khi đặt chỗ ${walletAmount(quote.maximumVnd)} xu`}
              className="min-w-0 flex-1 flex-row flex-wrap items-center justify-between gap-x-2 py-2"
            >
              <Text className="shrink text-sm text-muted">Tạm giữ khi đặt chỗ</Text>
              <View className="flex-row items-center gap-1">
                <Text className="font-bold text-ink">{walletAmount(quote.maximumVnd)}</Text>
                <WalletCoin size={16} />
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Giải thích khoản tạm giữ"
              accessibilityState={{ expanded: showHoldNote }}
              onPress={() => setShowHoldNote((value) => !value)}
              className="h-11 w-11 items-center justify-center rounded-full active:bg-primary-border"
            >
              <Icon icon={CircleAlert} size="sm" tone="primary" />
            </Pressable>
          </View>
          {showHoldNote && (
            <Text className="pb-3 text-sm text-muted">
              Chốt tiền khi bạn xuống xe. Xu dư sẽ về số dư khả dụng.
            </Text>
          )}
          {shortfall > 0n && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Mở ví · Cần thêm ${walletAmount(shortfall)} xu`}
              disabled={disabled}
              onPress={onOpenWallet}
              className="min-h-11 flex-row flex-wrap items-center gap-1 border-t border-border py-2"
            >
              <Text className="font-bold text-primary">
                Mở ví · Cần thêm {walletAmount(shortfall)}
              </Text>
              <WalletCoin size={16} />
            </Pressable>
          )}
        </View>
      )}
    </Card>
  );
}
