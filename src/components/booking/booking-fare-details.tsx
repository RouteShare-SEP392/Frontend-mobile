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
  const estimate = booking.estimatedFareDetails;
  const showBookingEstimate =
    fare.finalized &&
    booking.estimatedTotalAmount != null &&
    (moneyLabel(booking.estimatedTotalAmount) !== amount ||
      (estimate != null &&
        (moneyLabel(estimate.baseAmount) !== moneyLabel(booking.baseAmount) ||
          moneyLabel(estimate.platformFee ?? '0') !== moneyLabel(booking.platformFee ?? '0') ||
          moneyLabel(estimate.discountAmount ?? '0') !==
            moneyLabel(booking.discountAmount ?? '0') ||
          (estimate.platformFeePercent != null &&
            Number(estimate.platformFeePercent) !==
              Number(booking.farePlatformFeePercent ?? NaN)))));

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
      {showBookingEstimate && (
        <View className="mb-3 border-b border-border pb-3">
          <Text className="mb-1 text-sm font-semibold text-ink">Lúc đặt chỗ</Text>
          {estimate && (
            <>
              <FareLine label="Phần chia dự kiến" value={moneyLabel(estimate.baseAmount)} />
              {Number(estimate.platformFee) > 0 && (
                <FareLine
                  label={
                    estimate.platformFeePercent
                      ? `Phí nền tảng (${Number(estimate.platformFeePercent).toLocaleString('vi-VN')}%)`
                      : 'Phí nền tảng'
                  }
                  value={'+' + moneyLabel(estimate.platformFee)}
                  valueTone="deduction"
                />
              )}
              {Number(estimate.discountAmount) > 0 && (
                <FareLine
                  label="Giảm giá"
                  value={'−' + moneyLabel(estimate.discountAmount)}
                  valueTone="credit"
                />
              )}
            </>
          )}
          {(estimate?.pickupSurchargeVnd ?? 0) > 0 && (
            <FareLine
              label="Phụ phí đón khách"
              value={'+' + moneyLabel(String(estimate?.pickupSurchargeVnd))}
              valueTone="deduction"
            />
          )}
          <FareLine
            label="Tạm tính lúc đặt"
            value={moneyLabel(booking.estimatedTotalAmount)}
            strong
          />
        </View>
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
          value={'+' + moneyLabel(booking.platformFee)}
          valueTone="deduction"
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
            valueTone="credit"
          />
        </>
      )}
      {fare.finalized && (booking.pickupSurchargeVnd ?? 0) > 0 && (
        <FareLine
          label="Phụ phí đón khách"
          value={'+' + moneyLabel(String(booking.pickupSurchargeVnd))}
          valueTone="deduction"
        />
      )}
      <FareLine
        label={fare.finalized ? 'Tổng tiền đã chốt' : 'Tổng dự kiến'}
        value={amount}
        strong
      />
      {(held != null || settledByWallet || (released != null && Number(released) > 0)) && (
        <View className="mb-1 mt-3 border-t border-border pt-3">
          <Text className="text-sm font-semibold text-ink">Khoản tạm giữ</Text>
        </View>
      )}
      {held != null && (
        <FareLine
          label={booking.walletHeldVnd != null ? 'Đang tạm giữ' : 'Đã tạm giữ lúc đặt'}
          value={moneyLabel(held)}
          valueTone="hold"
        />
      )}
      {settledByWallet && (
        <FareLine label="Dùng từ khoản tạm giữ" value={'−' + amount} valueTone="deduction" />
      )}
      {released != null && Number(released) > 0 && (
        <FareLine label="Đã trả lại ví" value={'+' + moneyLabel(released)} valueTone="credit" />
      )}
      {fare.finalized && fare.amount != null && booking.collectionState != null && !paid && (
        <FareLine
          label="Còn phải trả"
          value={booking.collectionState === 'NOT_REQUIRED' ? moneyLabel('0') : amount}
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
