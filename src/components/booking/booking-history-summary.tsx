import React from 'react';
import { Text, View } from 'react-native';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { BookingFareSummary } from '@/components/fare-breakdown/fare-breakdown-content';
import { TripSection } from '@/components/trip-detail/trip-section';
import { BookingDriverCard } from './booking-driver-card';
import { HistoryRouteMap } from './history-route-map';
import { bookingStatusParts } from '@/lib/booking-status-copy';
import { EndedReasonNote } from '@/components/trips/ended-reason-note';
import { bookingRests } from '@/lib/booking-rests';
import { historyTime } from '@/lib/fare-breakdown';

export function BookingHistorySummary({
  booking,
  trip,
}: {
  booking: BookingApi;
  trip?: TripDetail;
}) {
  const rests = bookingRests(
    trip?.stops ?? [],
    booking.plannedPickupTime,
    booking.plannedDropoffTime,
  );
  const completed = booking.status === 'COMPLETED' || !!booking.alightedAt;
  const reason = bookingStatusParts(booking);
  return (
    <>
      <View className="bg-surface rounded-2xl border border-border p-4 mb-3">
        <Text className="text-lg font-bold text-ink">
          {booking.status === 'CANCELLED'
            ? 'Đã hủy'
            : completed
              ? 'Hoàn thành'
              : booking.status === 'REJECTED'
                ? 'Bị từ chối'
                : 'Hết hạn'}
        </Text>
        <Text className="text-xs text-muted mt-1">{historyTime(booking.plannedPickupTime)}</Text>
        <Text className="text-sm text-ink mt-3">
          {booking.pickupLabel} → {booking.dropoffLabel}
        </Text>
        <View className="mt-2">
          <EndedReasonNote summary={reason.summary} detail={reason.detail} />
        </View>
        <Text selectable className="text-xs text-muted mt-3">
          Mã đặt chỗ · {booking.bookingCode}
        </Text>
      </View>
      <BookingFareSummary booking={booking} />
      <TripSection
        title="Hành trình của bạn"
        tone="route"
        summary={`${booking.seatsBooked} chỗ · ${rests.length} điểm nghỉ trong lịch dự kiến`}
      >
        <HistoryRouteMap booking={booking} trip={trip} />
        <Text className="font-semibold text-ink">Điểm đón đã đặt · {booking.pickupLabel}</Text>
        <Text className="text-sm text-muted mt-1">
          Giờ hẹn đón: {historyTime(booking.plannedPickupTime)}
        </Text>
        <Text className="text-sm text-ink mt-1">Đã đón: {historyTime(booking.boardedAt)}</Text>
        {rests.map((stop) => (
          <View key={stop.id} className="mt-3">
            <Text className="text-sm text-ink font-semibold">
              Điểm nghỉ · {stop.stopName || stop.stopAddress}
            </Text>
            <Text className="text-xs text-muted mt-1">
              Lịch dự kiến: đến {historyTime(stop.plannedArrivalTime)} · rời{' '}
              {historyTime(stop.plannedDepartureTime)}
            </Text>
          </View>
        ))}
        <Text className="font-semibold text-ink mt-4">
          Điểm trả đã đặt · {booking.dropoffLabel}
        </Text>
        <Text className="text-sm text-muted mt-1">
          Dự kiến trả: {historyTime(booking.plannedDropoffTime)}
        </Text>
        <Text className="text-sm text-ink mt-1">Đã trả: {historyTime(booking.alightedAt)}</Text>
        {booking.receiptConfirmedAt && (
          <Text className="text-xs text-muted mt-3">
            Xác nhận thu: {historyTime(booking.receiptConfirmedAt)}
          </Text>
        )}
      </TripSection>
      <BookingDriverCard
        name={booking.driverDisplayName || 'Tài xế RouteShare'}
        vehicleLabel={booking.vehicleLabel}
        vehiclePlate={booking.vehiclePlate}
        avatarUrl={trip?.driver?.avatarUrl}
        vehiclePhotoUrl={trip?.vehicle?.photoUrl}
        vehicleType={trip?.vehicle?.vehicleType}
      />
    </>
  );
}
