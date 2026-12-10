import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Info } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { RouteMarker } from '@/components/common/route-marker';
import { bookingRests } from '@/lib/booking-rests';
import { formatVietnamDisplayDate } from '@/lib/trip-calendar';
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

const km = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });

function TimelineRow({
  kind,
  index,
  children,
}: {
  kind: 'origin' | 'rest' | 'destination';
  index?: number;
  children: React.ReactNode;
}) {
  return (
    <View className="flex-row gap-3">
      <View
        className="w-5 items-center"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <View
          className={`absolute w-px bg-border ${kind === 'origin' ? 'top-3' : 'top-0'} ${kind === 'destination' ? 'h-3' : 'bottom-0'}`}
        />
        <View className="mt-0.5">
          <RouteMarker kind={kind} index={index} compact />
        </View>
      </View>
      <View className={`flex-1 ${kind === 'destination' ? '' : 'pb-4'}`}>{children}</View>
    </View>
  );
}

export function BookingJourneyTimeline({
  preview,
  stops,
}: {
  preview: BookingPreviewApi;
  stops: TripDetailStop[];
}) {
  const rests = bookingRests(stops, preview.plannedPickupTime, preview.plannedDropoffTime, preview);
  const [showRests, setShowRests] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const duration = Math.round(
    (Date.parse(preview.plannedDropoffTime) - Date.parse(preview.plannedPickupTime)) / 60000,
  );
  const pickupDate = formatVietnamDisplayDate(preview.plannedPickupTime);
  const dropoffDate = formatVietnamDisplayDate(preview.plannedDropoffTime);
  const meters = preview.segmentDistanceMeters;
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
          <Icon icon={Info} size="md" tone="primary" />
        </Pressable>
      </View>
      {typeof meters === 'number' && Number.isFinite(meters) && meters > 0 && (
        <Text className="text-xs text-muted mt-1 mb-4">
          Từ điểm đón đến điểm trả:{' '}
          <Text className="font-bold text-ink">
            {meters < 50 ? '< 0,1' : km.format(meters / 1000)} km
          </Text>
        </Text>
      )}
      {showInfo && (
        <Text className="mb-2 rounded-lg bg-surface-muted p-3 text-sm text-muted">
          Giờ đón trên là giờ hẹn khi bạn xác nhận đặt chỗ. Giờ xe tới thực tế được cập nhật riêng
          khi chuyến bắt đầu.
          {duration > 0
            ? ` Dự kiến ${duration} phút${rests.length ? ', gồm thời gian nghỉ' : ''}.`
            : ''}
        </Text>
      )}
      <TimelineRow kind="origin">
        <Text className="text-sm text-muted">
          Đón bạn ·{' '}
          <Text className="font-bold text-primary">{journeyTime(preview.plannedPickupTime)}</Text>
          {pickupDate && <Text className="text-xs">{` · ${pickupDate}`}</Text>}
        </Text>
        <Text className="text-ink mt-1">Địa chỉ bạn chọn: {preview.pickupLabel}</Text>
      </TimelineRow>
      {(showRests ? rests : rests.slice(0, 2)).map((stop, index) => {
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
          <TimelineRow key={stop.id} kind="rest" index={index + 1}>
            <Text className="font-bold text-ink">{stop.stopName || stop.stopAddress}</Text>
            {/* The driver's name for a stop can be short ("chợ"); the address says which one. */}
            {stop.stopAddress && stop.stopAddress !== stop.stopName ? (
              <Text className="text-ink mt-1">{stop.stopAddress}</Text>
            ) : null}
            <Text className="text-muted mt-1">
              {Date.parse(stop.plannedArrivalTime) === Date.parse(stop.plannedDepartureTime)
                ? `Dự kiến ${journeyTime(stop.plannedArrivalTime)}`
                : `Đến ${journeyTime(stop.plannedArrivalTime)} · Rời ${journeyTime(stop.plannedDepartureTime)}`}
            </Text>
            {wait > 0 && <Text className="text-muted mt-1">Thời gian nghỉ: {wait} phút</Text>}
          </TimelineRow>
        );
      })}
      {rests.length > 2 && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showRests }}
          className="min-h-11 justify-center"
          onPress={() => setShowRests((shown) => !shown)}
        >
          <Text className="font-semibold text-primary">
            {showRests ? 'Thu gọn điểm nghỉ' : `Xem thêm ${rests.length - 2} điểm nghỉ`}
          </Text>
        </Pressable>
      )}
      <TimelineRow kind="destination">
        <Text className="text-sm text-muted">
          Trả bạn ·{' '}
          <Text className="font-bold text-danger">{journeyTime(preview.plannedDropoffTime)}</Text>
          {dropoffDate && dropoffDate !== pickupDate && (
            <Text className="text-xs">{` · ${dropoffDate}`}</Text>
          )}
        </Text>
        <Text className="text-ink mt-1">Địa chỉ bạn chọn: {preview.dropoffLabel}</Text>
      </TimelineRow>
    </View>
  );
}
