import React from 'react';
import { Text, View } from 'react-native';
import { FareCard, FareLine } from './fare-card';
import { bookingFare, collectionLabel, moneyLabel } from '@/lib/fare-breakdown';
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
    <View className="bg-brand-50 border border-brand-200 rounded-2xl p-5 mb-3">
      <Text className="text-sm text-brand-900 font-semibold">
        {fare.label} · {booking.seatsBooked} chỗ
      </Text>
      <Text className="text-3xl font-bold text-brand-900 mt-2">{moneyLabel(fare.amount)}</Text>
      {fare.finalized && (
        <Text className="text-brand-900 font-semibold mt-2">
          {collectionLabel(booking, driver)}
        </Text>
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

export function DriverFareSummary({ summary }: { summary: DriverTripSummary }) {
  return (
    <>
      <FareCard title="Thu nhập">
        <Text className="text-3xl font-bold text-brand-900">
          {moneyLabel(summary.driverEarnings)}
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
        <FareLine label="Thu nhập" value={moneyLabel(summary.driverEarnings)} strong />
      </TripSection>
    </>
  );
}
