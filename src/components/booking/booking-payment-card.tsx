import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/primitives';
import type { BookingApi } from '@/types/booking-api';
import { formatRecordedVnd as formatVnd } from '@/lib/cost-estimate';

export type PaymentBooking = Pick<
  BookingApi,
  | 'id'
  | 'fareStatus'
  | 'totalAmount'
  | 'collectionState'
  | 'supportsDropoffSettlement'
  | 'receiptConfirmedAt'
  | 'baseAmount'
  | 'discountPercent'
  | 'discountAmount'
  | 'platformFee'
  | 'driverEarnings'
>;
export function BookingPaymentCard({
  booking,
  isOwnerDriver,
  showOutstandingBadge = true,
  onReceived,
  driverReceiptAction,
  pending = false,
  error,
  transferAction,
}: {
  booking: PaymentBooking;
  isOwnerDriver: boolean;
  showOutstandingBadge?: boolean;
  onReceived?: () => Promise<unknown>;
  driverReceiptAction?: React.ReactNode;
  pending?: boolean;
  error?: string | null;
  transferAction?: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  if (booking.fareStatus !== 'FINALIZED' || booking.totalAmount == null) return null;
  const amount = Number(booking.totalAmount);
  if (!Number.isFinite(amount)) return null;
  const free = booking.collectionState === 'NOT_REQUIRED' || amount === 0;
  const received = booking.collectionState === 'RECEIVED';
  const hasDiscount = booking.discountAmount != null && Number(booking.discountAmount) > 0;
  const amountLabel = received
    ? isOwnerDriver
      ? 'Đã thu'
      : 'Đã thanh toán'
    : free
      ? 'Không cần thanh toán'
      : isOwnerDriver
        ? 'Cần thu'
        : 'Cần trả';
  return (
    <View className="bg-surface rounded-2xl p-4 mt-3 border border-border">
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="text-sm text-muted">{amountLabel}</Text>
          <Text className="text-xl font-bold text-ink mt-1">{formatVnd(amount)}</Text>
        </View>
        {showOutstandingBadge && !free && !received && (
          <Badge tone="warning" label={isOwnerDriver ? 'Chưa thu' : 'Chưa thanh toán'} />
        )}
      </View>
      {isOwnerDriver && hasDiscount && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)}
          className="min-h-11 justify-center"
        >
          <Text className="text-primary font-semibold">Chi tiết giá</Text>
        </Pressable>
      )}
      {hasDiscount && (!isOwnerDriver || expanded) && (
        <View className="mt-2 gap-1">
          {booking.baseAmount != null && (
            <Text className="text-muted">
              Phần chia thực tế {formatVnd(Number(booking.baseAmount))}
            </Text>
          )}
          <Text className="text-muted">
            Ưu đãi khách quen ({Number(booking.discountPercent)}%) −
            {formatVnd(Number(booking.discountAmount))}
          </Text>
          {isOwnerDriver && booking.platformFee != null && (
            <Text className="text-muted">
              Phí nền tảng {formatVnd(Number(booking.platformFee))}
            </Text>
          )}
          {isOwnerDriver && booking.driverEarnings != null && (
            <Text className="text-ink font-semibold">
              Sau phí nền tảng {formatVnd(Number(booking.driverEarnings))}
            </Text>
          )}
        </View>
      )}
      {isOwnerDriver &&
        !free &&
        !received &&
        booking.supportsDropoffSettlement &&
        (driverReceiptAction ??
          (onReceived && (
            <Button
              fullWidth
              className="mt-3"
              loading={pending}
              accessibilityLabel={`Xác nhận đã thu ${formatVnd(amount)}`}
              onPress={() =>
                Alert.alert(
                  'Xác nhận đã thu tiền?',
                  `Chỉ xác nhận khi đã nhận đủ ${formatVnd(amount)}.`,
                  [
                    { text: 'Để sau', style: 'cancel' },
                    { text: 'Đã nhận tiền mặt', onPress: () => void onReceived().catch(() => {}) },
                  ],
                )
              }
            >
              {`Xác nhận đã thu ${formatVnd(amount)}`}
            </Button>
          )))}
      {!free && !received && transferAction}
      {!!error && (
        <Text accessibilityRole="alert" className="text-danger mt-2">
          {error}
        </Text>
      )}
    </View>
  );
}
