import React from 'react';
import { Text, View } from 'react-native';
import { bookingRests } from '@/lib/booking-rests';
import type { BookingPreviewApi } from '@/types/booking-api';
import type { TripDetailStop } from '@/types/trip-detail';
const vietnamTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function journeyTime(iso: string) {
  const time = Date.parse(iso);
  return Number.isFinite(time) ? vietnamTime.format(time) : '—';
}

export function BookingJourneyTimeline({
  preview,
  stops,
}: {
  preview: BookingPreviewApi;
  stops: TripDetailStop[];
}) {
  const rests = bookingRests(stops, preview.plannedPickupTime, preview.plannedDropoffTime);
  const duration = Math.round(
    (Date.parse(preview.plannedDropoffTime) - Date.parse(preview.plannedPickupTime)) / 60000,
  );
  return (
    <View className="bg-surface rounded-3xl p-4 mb-4 border border-border">
      <Text className="font-bold text-lg text-ink">Lịch trình của bạn</Text>
      <Text className="text-xs text-muted mt-1 mb-4">
        Dự kiến {duration} phút trên xe · Đã gồm thời gian nghỉ trong chặng
      </Text>
      <View className="border-l-2 border-primary pl-4 pb-4">
        <Text className="font-bold text-primary">
          Đón bạn · {journeyTime(preview.plannedPickupTime)}
        </Text>
        <Text className="text-ink mt-1">{preview.pickupLabel}</Text>
      </View>
      {rests.map((stop, index) => {
        const arrival = Math.max(
          Date.parse(stop.plannedArrivalTime),
          Date.parse(preview.plannedPickupTime),
        );
        const departure = Math.min(
          Date.parse(stop.plannedDepartureTime),
          Date.parse(preview.plannedDropoffTime),
        );
        const wait = Math.max(0, Math.round((departure - arrival) / 60000));
        return (
          <View key={stop.id} className="border-l-2 border-warning pl-4 pb-4">
            <Text className="font-bold text-ink">
              Nghỉ {index + 1} · {stop.stopName || stop.stopAddress}
            </Text>
            {/* The driver's name for a stop can be short ("chợ"); the address says which one. */}
            {stop.stopAddress && stop.stopAddress !== stop.stopName ? (
              <Text className="text-ink mt-1">{stop.stopAddress}</Text>
            ) : null}
            <Text className="text-muted mt-1">
              Đến {journeyTime(stop.plannedArrivalTime)} · Rời{' '}
              {journeyTime(stop.plannedDepartureTime)}
            </Text>
            <Text className="text-muted mt-1">Thời gian nghỉ trong chặng: {wait} phút</Text>
          </View>
        );
      })}
      {!rests.length && (
        <Text className="text-muted pl-4 pb-4">Không có điểm nghỉ trong chặng</Text>
      )}
      <View className="border-l-2 border-danger pl-4">
        <Text className="font-bold text-danger">
          Trả bạn · {journeyTime(preview.plannedDropoffTime)}
        </Text>
        <Text className="text-ink mt-1">{preview.dropoffLabel}</Text>
      </View>
      <Text className="text-xs text-muted mt-4">
        Giờ đón trên là giờ hẹn khi bạn xác nhận đặt chỗ, đã tính các điểm nghỉ trước đó. Giờ xe tới
        thực tế được cập nhật riêng khi chuyến bắt đầu.
      </Text>
    </View>
  );
}
