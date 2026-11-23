import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Info } from 'lucide-react-native';
import { colors } from '@/theme/colors';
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
  const [showInfo, setShowInfo] = useState(false);
  const duration = Math.round(
    (Date.parse(preview.plannedDropoffTime) - Date.parse(preview.plannedPickupTime)) / 60000,
  );
  return (
    <View className="bg-surface rounded-3xl p-4 mb-4 border border-border">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 font-bold text-lg text-ink">Lịch trình của bạn</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chú thích lịch trình"
          accessibilityState={{ expanded: showInfo }}
          onPress={() => setShowInfo(!showInfo)}
          className="h-11 w-11 shrink-0 items-center justify-center"
        >
          <Info size={20} color={colors.primary} />
        </Pressable>
      </View>
      {showInfo && (
        <Text className="mb-2 rounded-lg bg-surface-muted p-3 text-sm text-muted">
          Giờ đón trên là giờ hẹn khi bạn xác nhận đặt chỗ. Giờ xe tới thực tế được cập nhật riêng
          khi chuyến bắt đầu.
        </Text>
      )}
      <Text className="text-xs text-muted mt-1 mb-4">
        Dự kiến {duration} phút trên xe{rests.length > 0 ? ' · Đã gồm thời gian nghỉ' : ''}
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
            {wait > 0 && <Text className="text-muted mt-1">Thời gian nghỉ: {wait} phút</Text>}
          </View>
        );
      })}
      <View className="border-l-2 border-danger pl-4">
        <Text className="font-bold text-danger">
          Trả bạn · {journeyTime(preview.plannedDropoffTime)}
        </Text>
        <Text className="text-ink mt-1">{preview.dropoffLabel}</Text>
      </View>
    </View>
  );
}
