import { PaymentMethodIcon, PAYMENT_METHOD_LABEL } from './payment-method-icon';
import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Tag } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Pressable, Text, View } from 'react-native';
import { FareCard, FareLine } from './fare-card';
import {
  bookingFare,
  collectionLabel,
  driverHistoryProceedsLabel,
  moneyLabel,
} from '@/lib/fare-breakdown';
import type { BookingApi } from '@/types/booking-api';
import type { DriverTripSummary } from '@/types/driver-trip-summary';
import { TripSection } from '@/components/trip-detail/trip-section';

export function BookingFareSummary({
  booking,
  driver = false,
}: {
  booking: BookingApi;
  driver?: boolean;
}) {
  const fare = bookingFare(booking);
  return (
    <View className="bg-primary-soft border border-primary-border rounded-2xl p-5 mb-3">
      <Text className="text-sm text-primary font-semibold">
        {fare.label} · {booking.seatsBooked} chỗ
      </Text>
      <Text className="text-3xl font-bold text-primary-dark mt-2">{moneyLabel(fare.amount)}</Text>
      {fare.finalized && (
        <Text className="text-primary font-semibold mt-2">{collectionLabel(booking, driver)}</Text>
      )}
      <Text className="text-xs text-muted mt-2">
        {fare.finalized
          ? 'Chi phí đã chốt cho đặt chỗ này. Xác nhận thu tiền được ghi nhận riêng.'
          : ['CANCELLED', 'REJECTED', 'EXPIRED'].includes(booking.status)
            ? 'Đặt chỗ đã kết thúc. Chưa có chi phí đã chốt.'
            : 'Chi phí thực tế được chốt khi trả khách.'}
      </Text>
    </View>
  );
}

export function DriverFareSummary({
  summary,
  historyLayout = false,
  bookings,
  hasMoreBookings = false,
}: {
  summary: DriverTripSummary;
  historyLayout?: boolean;
  bookings?: readonly BookingApi[];
  hasMoreBookings?: boolean;
}) {
  if (historyLayout) {
    const finalized = bookings?.filter((booking) => booking.fareStatus === 'FINALIZED') ?? [];
    const collected = finalized.filter(
      (booking) => booking.collectionState === 'RECEIVED' && Number(booking.totalAmount) > 0,
    );
    const receivedInCash =
      Number(summary.collectedAmount) > 0 &&
      collected.length > 0 &&
      !hasMoreBookings &&
      collected.every((booking) => booking.receiptMethod === 'CASH');
    const cashFees = Number(summary.cashPlatformFee ?? 0);
    const debitedFees = Number(summary.walletFeeDebited ?? 0);
    const outstandingFees = Number(summary.walletFeeOutstanding ?? 0);
    // Compare the breakdown with the server totals before hiding aggregate rows.
    // Older receipts and other payment methods may not be covered by the split.
    const hasMethodBreakdown =
      summary.cashCollectedAmount != null || summary.driverWalletCredit != null;
    const showTotalReceipts =
      !hasMethodBreakdown ||
      summary.collectedAmount == null ||
      Math.abs(
        Number(summary.collectedAmount) -
          (Number(summary.cashCollectedAmount ?? 0) +
            Number(summary.driverWalletCredit ?? 0) +
            Number(summary.walletPlatformCredit ?? 0)),
      ) >= 0.005;
    const showTotalFees =
      !hasMethodBreakdown ||
      summary.collectedPlatformFee == null ||
      Math.abs(
        Number(summary.collectedPlatformFee) -
          (cashFees + Number(summary.walletPlatformCredit ?? 0)),
      ) >= 0.005;
    const cashFeeFullyDebited =
      cashFees > 0 && cashFees === debitedFees && outstandingFees === 0 && !showTotalFees;
    return (
      <TripSection
        title="Tiền thực nhận"
        amount={driverHistoryProceedsLabel(summary.netCollectedAmount)}
        tone="cost"
        leading={receivedInCash ? <PaymentMethodIcon method="CASH" /> : undefined}
      >
        {showTotalReceipts && (
          <FareLine label="Khách đã thanh toán" value={moneyLabel(summary.collectedAmount)} />
        )}
        {showTotalFees && Number(summary.collectedPlatformFee) > 0 && (
          <FareLine
            label="Tổng phí nền tảng"
            value={'−' + moneyLabel(summary.collectedPlatformFee)}
            valueTone="deduction"
          />
        )}
        {summary.driverWalletCredit != null && (
          <FareLine
            label="Đã cộng vào ví tài xế"
            valueTone={Number(summary.driverWalletCredit) > 0 ? 'credit' : undefined}
            value={
              (Number(summary.driverWalletCredit) > 0 ? '+' : '') +
              moneyLabel(summary.driverWalletCredit)
            }
            strong
          />
        )}
        {Number(summary.walletPlatformCredit) > 0 && (
          <FareLine
            label="Phí thanh toán qua ví"
            detail="Đã khấu trừ trước khi cộng vào ví"
            value={'−' + moneyLabel(summary.walletPlatformCredit)}
            valueTone="deduction"
          />
        )}
        {summary.cashCollectedAmount != null && (
          <FareLine
            label="Đã thu tiền mặt"
            valueTone={Number(summary.cashCollectedAmount) > 0 ? 'credit' : undefined}
            value={
              (Number(summary.cashCollectedAmount) > 0 ? '+' : '') +
              moneyLabel(summary.cashCollectedAmount)
            }
            strong
          />
        )}
        {cashFees > 0 && (
          <FareLine
            label="Phí trên tiền mặt"
            detail={cashFeeFullyDebited ? 'Đã trừ từ ví tài xế' : undefined}
            value={'−' + moneyLabel(summary.cashPlatformFee)}
            valueTone="deduction"
          />
        )}
        {debitedFees > 0 && !cashFeeFullyDebited ? (
          <FareLine
            label="Đã trừ phí từ ví tài xế"
            value={'−' + moneyLabel(summary.walletFeeDebited)}
            valueTone="deduction"
          />
        ) : null}
        {Number(summary.walletFeeOutstanding) > 0 ? (
          <FareLine
            label="Phí nền tảng còn thiếu"
            value={moneyLabel(summary.walletFeeOutstanding)}
          />
        ) : null}
        {Number(summary.uncollectedAmount) > 0 ? (
          <FareLine label="Khoản chờ thanh toán" value={moneyLabel(summary.uncollectedAmount)} />
        ) : null}
        {finalized.length > 0 ? (
          <View className="mt-2 border-t border-border pt-3">
            <Text className="mb-1 text-sm font-semibold text-ink">Theo lượt đặt chỗ</Text>
            {finalized.map((booking) => (
              <HistoryFareBooking key={booking.id} booking={booking} />
            ))}
          </View>
        ) : null}
        {hasMoreBookings ? (
          <Text className="mt-2 text-xs text-muted">
            Mở Đặt chỗ trong chuyến để tải thêm lượt đặt.
          </Text>
        ) : null}
      </TripSection>
    );
  }

  return (
    <>
      <FareCard title="Thu nhập">
        <Text className="text-3xl font-bold text-primary-dark">
          {moneyLabel(summary.driverEarnings, true)}
        </Text>
        <Text className="text-xs text-muted mt-2">
          Phần tài xế nhận sau phí nền tảng; không đồng nghĩa đã thu đủ tiền.
        </Text>
        <FareLine label="Còn chưa thu" value={moneyLabel(summary.uncollectedAmount)} />
      </FareCard>
      <TripSection
        title="Chi tiết chi phí"
        tone="cost"
        summary="Tiền khách trả, phí nền tảng và tình trạng thu"
      >
        <FareLine label="Tổng chi phí đã chốt" value={moneyLabel(summary.finalizedTotalAmount)} />
        <FareLine label="Đã thu" value={moneyLabel(summary.collectedAmount)} />
        <FareLine label="Chưa thu" value={moneyLabel(summary.uncollectedAmount)} />
        <FareLine label="Phí nền tảng" value={moneyLabel(summary.platformFee)} />
        <FareLine label="Thu nhập" value={moneyLabel(summary.driverEarnings, true)} strong />
      </TripSection>
    </>
  );
}

function HistoryFareBooking({ booking }: { booking: BookingApi }) {
  const [expanded, setExpanded] = useState(false);
  const method =
    booking.collectionState === 'RECEIVED' && Number(booking.totalAmount) > 0
      ? booking.receiptMethod
      : null;
  const discount = Number(booking.discountAmount);
  const hasDiscount = Number.isFinite(discount) && discount > 0;
  const percent = Number(booking.discountPercent);
  const expandable = hasDiscount || method != null || booking.platformFee != null;
  const name = booking.passengerDisplayName || 'Hành khách';
  const amount = moneyLabel(booking.totalAmount);
  const row = (
    <>
      <View className="min-w-0 flex-1 flex-row items-center gap-1.5">
        <Text className="shrink text-sm font-semibold text-ink" numberOfLines={1}>
          {name}
        </Text>
        {hasDiscount && Number.isFinite(percent) && percent > 0 ? (
          <View className="shrink-0 flex-row items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5">
            <Icon icon={Tag} size="xs" tone="primary" />
            <Text className="text-xs font-semibold text-primary">
              {'−' + percent.toLocaleString('vi-VN') + '%'}
            </Text>
          </View>
        ) : null}
      </View>
      {method ? (
        <View
          accessible
          accessibilityLabel={PAYMENT_METHOD_LABEL[method]}
          className="h-6 w-6 shrink-0 items-center justify-center"
        >
          <PaymentMethodIcon method={method} compact />
        </View>
      ) : null}
      <Text className="shrink-0 text-sm font-semibold text-ink">{amount}</Text>
    </>
  );
  return (
    <View className="border-b border-border">
      {expandable ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Chi tiết giá ' + name}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((open) => !open)}
          className="min-h-11 flex-row items-center gap-2 py-2"
        >
          {row}
          <Icon icon={expanded ? ChevronUp : ChevronDown} size="sm" tone="muted" />
        </Pressable>
      ) : (
        <View className="min-h-11 flex-row items-center gap-2 py-2">{row}</View>
      )}
      {expandable && expanded ? (
        <View className="pb-2">
          {method && <FareLine label="Phương thức" value={PAYMENT_METHOD_LABEL[method]} />}
          {hasDiscount && booking.originalFareAmount != null && (
            <FareLine label="Giá trước giảm" value={moneyLabel(booking.originalFareAmount)} />
          )}
          {hasDiscount && (
            <FareLine
              label="Giảm giá khách quen"
              value={'−' + moneyLabel(booking.discountAmount)}
            />
          )}
          {Number(booking.platformFee) > 0 && (
            <FareLine
              label="Phí nền tảng"
              value={'−' + moneyLabel(booking.platformFee)}
              valueTone="deduction"
            />
          )}
          <FareLine
            label={booking.collectionState === 'RECEIVED' ? 'Khách đã trả' : 'Cước đã chốt'}
            value={amount}
          />
          {method === 'WALLET' && booking.walletDriverCreditVnd != null && (
            <FareLine
              label="Đã cộng vào ví tài xế"
              valueTone={Number(booking.walletDriverCreditVnd) > 0 ? 'credit' : undefined}
              value={
                (Number(booking.walletDriverCreditVnd) > 0 ? '+' : '') +
                moneyLabel(booking.walletDriverCreditVnd)
              }
              strong
            />
          )}
        </View>
      ) : null}
    </View>
  );
}
