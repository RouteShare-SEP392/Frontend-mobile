import {
  PaymentMethodIcon,
  PAYMENT_METHOD_LABEL,
} from '@/components/fare-breakdown/payment-method-icon';
import React from 'react';
import { Text, View } from 'react-native';
import { FareDetailsDisclosure, FareLine } from '@/components/fare-breakdown/fare-card';
import { Badge } from '@/components/ui/primitives';
import { UberGlyph } from '@/components/ui/uber-glyph';
import {
  bookingFare,
  collectionLabel,
  historyTime,
  moneyLabel,
  roundedPayableLabel,
} from '@/lib/fare-breakdown';
import type { BookingApi } from '@/types/booking-api';

export function BookingFareDetails({ booking }: { booking: BookingApi }) {
  const fare = bookingFare(booking);
  const amount = roundedPayableLabel(fare.amount);
  const status = collectionLabel(booking, false);
  const paid = status === 'Đã thanh toán';
  const method = paid && Number(fare.amount) > 0 ? (booking.receiptMethod ?? 'CASH') : null;
  const discount = Number(booking.discountAmount);
  const discountPercent = Number(booking.discountPercent);
  const receiptTime = booking.receiptConfirmedAt
    ? historyTime(booking.receiptConfirmedAt)
    : undefined;

  return (
    <FareDetailsDisclosure
      label={fare.finalized || fare.amount == null ? 'Tổng tiền' : 'Tạm tính'}
      amount={amount}
      leading={method ? <PaymentMethodIcon method={method} /> : undefined}
      caption={fare.finalized ? status : undefined}
      heading="Chi tiết thanh toán"
      accessibilityLabel={'Xem chi tiết thanh toán, ' + amount}
      headingBadge={paid ? <Badge label={status} tone="success" variant="outline" icon /> : null}
    >
      <Text className="text-sm font-semibold text-ink">Diễn biến giá</Text>
      <FareLine
        label="Tạm tính lúc đặt"
        detail={booking.requestedAt ? historyTime(booking.requestedAt) : undefined}
        value={roundedPayableLabel(booking.estimatedTotalAmount)}
      />
      {fare.finalized && discount > 0 && Number.isFinite(discount) && (
        <>
          {booking.originalFareAmount != null && (
            <FareLine label="Giá trước giảm" value={moneyLabel(booking.originalFareAmount)} />
          )}
          <FareLine
            label={
              Number.isFinite(discountPercent) && discountPercent > 0
                ? `Giảm giá (${discountPercent.toLocaleString('vi-VN')}%)`
                : 'Giảm giá'
            }
            value={'−' + moneyLabel(booking.discountAmount)}
          />
        </>
      )}
      <FareLine
        label="Tổng tiền đã chốt"
        value={roundedPayableLabel(fare.finalized ? fare.amount : null)}
        strong
      />
      <View className="my-3 h-px bg-border" />
      <View className="flex-row items-center gap-3">
        {method ? (
          <PaymentMethodIcon method={method} />
        ) : (
          <UberGlyph name="wallet" size={22} tone="muted" />
        )}
        <View className="flex-1">
          <Text className="text-sm font-semibold text-ink">Phương thức thanh toán</Text>
          <Text className="text-sm text-muted">
            {method ? PAYMENT_METHOD_LABEL[method] : 'Chưa ghi nhận phương thức'}
          </Text>
        </View>
      </View>
      {paid ? (
        receiptTime ? (
          <FareLine label="Xác nhận thu" value={receiptTime} />
        ) : null
      ) : (
        <FareLine label="Trạng thái" detail={receiptTime} value={status} />
      )}
    </FareDetailsDisclosure>
  );
}
