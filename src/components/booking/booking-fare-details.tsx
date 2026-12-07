import {
  PaymentMethodIcon,
  PAYMENT_METHOD_LABEL,
} from '@/components/fare-breakdown/payment-method-icon';
import React from 'react';
import { Text, View } from 'react-native';
import { FareDetailsDisclosure, FareLine } from '@/components/fare-breakdown/fare-card';
import { EstimatedFare } from '@/components/fare-breakdown/estimated-fare';
import { Badge } from '@/components/ui/primitives';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { bookingFare, collectionLabel, historyTime, moneyLabel } from '@/lib/fare-breakdown';
import type { BookingApi } from '@/types/booking-api';

export function BookingFareDetails({ booking }: { booking: BookingApi }) {
  const fare = bookingFare(booking);
  const amount = moneyLabel(fare.amount);
  const status = collectionLabel(booking, false);
  const paid = status === 'Đã thanh toán';
  const method = booking.walletHeldVnd != null ? 'WALLET' : booking.receiptMethod;
  const held = booking.walletOriginalHoldVnd ?? booking.walletHeldVnd;
  const released = booking.walletReleasedVnd;
  const settledByWallet = paid && method === 'WALLET';
  const feePercent = booking.farePlatformFeePercent;
  const discount = Number(booking.discountAmount);
  const discountPercent = Number(booking.discountPercent);
  const receiptTime = booking.receiptConfirmedAt
    ? historyTime(booking.receiptConfirmedAt)
    : undefined;

  if (!fare.finalized && fare.amount != null) {
    return (
      <EstimatedFare
        bookingDetail
        payable={fare.amount}
        details={booking.estimatedFareDetails}
        discountPercent={discountPercent}
      />
    );
  }

  return (
    <FareDetailsDisclosure
      label="Tổng tiền"
      amount={amount}
      leading={method ? <PaymentMethodIcon method={method} /> : undefined}
      caption={fare.finalized ? status : undefined}
      heading="Chi tiết thanh toán"
      accessibilityLabel={'Xem chi tiết thanh toán, ' + amount}
      headingBadge={paid ? <Badge label={status} tone="success" variant="outline" icon /> : null}
    >
      {fare.finalized && booking.estimatedTotalAmount != null && (
        <FareLine label="Tạm tính lúc đặt" value={moneyLabel(booking.estimatedTotalAmount)} />
      )}
      {fare.finalized && booking.baseAmount != null && (
        <FareLine label="Phần chia thực tế" value={moneyLabel(booking.baseAmount)} />
      )}
      {fare.finalized && booking.platformFee != null && Number(booking.platformFee) > 0 && (
        <FareLine
          label={
            feePercent == null
              ? 'Phí nền tảng'
              : `Phí nền tảng (${Number(feePercent).toLocaleString('vi-VN')}%)`
          }
          value={moneyLabel(booking.platformFee)}
        />
      )}
      {fare.finalized && discount > 0 && Number.isFinite(discount) && (
        <>
          {booking.baseAmount == null && booking.originalFareAmount != null && (
            <FareLine label="Giá trước giảm" value={moneyLabel(booking.originalFareAmount)} />
          )}
          <FareLine
            label={
              Number.isFinite(discountPercent) && discountPercent > 0
                ? `Giảm giá khách quen (${discountPercent.toLocaleString('vi-VN')}%)`
                : 'Giảm giá'
            }
            value={'−' + moneyLabel(booking.discountAmount)}
          />
        </>
      )}
      <FareLine
        label={fare.finalized ? 'Tổng tiền đã chốt' : 'Tổng dự kiến'}
        value={amount}
        strong
      />
      {held != null && (
        <FareLine
          label={booking.walletHeldVnd != null ? 'Đang tạm giữ' : 'Đã tạm giữ lúc đặt'}
          value={moneyLabel(held)}
        />
      )}
      {settledByWallet && <FareLine label="Dùng từ khoản tạm giữ" value={amount} />}
      {released != null && Number(released) > 0 && (
        <FareLine label="Đã trả lại ví" value={moneyLabel(released)} />
      )}
      {fare.finalized &&
        fare.amount != null &&
        booking.collectionState != null &&
        !(paid && method === 'CASH') && (
          <FareLine
            label="Còn phải trả"
            value={paid || booking.collectionState === 'NOT_REQUIRED' ? moneyLabel('0') : amount}
            strong
          />
        )}
      {fare.finalized && (
        <>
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
        </>
      )}
    </FareDetailsDisclosure>
  );
}
