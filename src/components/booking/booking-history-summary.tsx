import { vehicleTypeLabel } from '@/components/common/vehicle-summary';
import React from 'react';
import { Text, View } from 'react-native';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { BookingStatus } from '@/types';
import { ItineraryTimeline } from '@/components/common/itinerary-timeline';
import { BookingStatusBadge } from '@/components/trips/booking-status-badge';
import { EndedReasonNote } from '@/components/trips/ended-reason-note';
import { bookingStatusParts } from '@/lib/booking-status-copy';
import { bookingRests } from '@/lib/booking-rests';
import { dropoffTimeLabel } from '@/lib/dropoff-time-label';
import { formatVietnamTimeHm } from '@/lib/trip-calendar';

import { BookingDriverCard } from './booking-driver-card';
import { HistoryRouteMap } from './history-route-map';
import { BookingFareDetails } from './booking-fare-details';
import { SubmittedReviewStars } from '@/components/reviews/submitted-review-card';

function timeHint(label: string, timestamp?: string | null) {
  const time = formatVietnamTimeHm(timestamp);
  return time ? `${label}: ${time}` : undefined;
}

function durationMinutes(start?: string | null, end?: string | null) {
  if (!start || !end) return undefined;
  const elapsed = Date.parse(end) - Date.parse(start);
  return Number.isFinite(elapsed) && elapsed > 0
    ? Math.max(1, Math.round(elapsed / 60000))
    : undefined;
}

export function BookingHistorySummary({
  booking,
  trip,
  reviewRating,
}: {
  booking: BookingApi;
  trip?: TripDetail;
  reviewRating?: number | null;
}) {
  const rests = bookingRests(
    trip?.stops ?? [],
    booking.plannedPickupTime,
    booking.plannedDropoffTime,
    booking,
  );
  const savedVehicleType = vehicleTypeLabel(trip?.vehicle?.vehicleType)
    ? trip?.vehicle?.vehicleType
    : booking.vehicleType;
  const vehicleLabel = [
    booking.vehicleLabel,
    [trip?.vehicle?.make, trip?.vehicle?.model].filter(Boolean).join(' '),
  ]
    .map((label) => label?.trim())
    .find((label) => label && !/^xe$/i.test(label));
  const pickupMeetingLabel = booking.pickupMeetingLabel?.trim();
  const dropoffMeetingLabel = booking.dropoffMeetingLabel?.trim();
  const requestedPickup = booking.pickupLabel?.trim();
  const requestedDropoff = booking.dropoffLabel?.trim();
  const distance = booking.bookedDistanceMeters;
  const actualMinutes = durationMinutes(booking.boardedAt, booking.alightedAt);
  const plannedMinutes = durationMinutes(booking.plannedPickupTime, booking.plannedDropoffTime);
  const duration = actualMinutes ?? plannedMinutes;
  const metrics = [
    distance != null && Number.isFinite(distance) && distance > 0
      ? (distance / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' km'
      : undefined,
    duration != null ? duration + (actualMinutes == null ? ' phút dự kiến' : ' phút') : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const ended = booking.status !== BookingStatus.COMPLETED;
  const reason = ended ? bookingStatusParts(booking) : null;

  return (
    <>
      <View className="mb-4 flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-1">
          <Text className="text-xs text-muted">Mã đặt chỗ</Text>
          <Text selectable className="mt-1 text-base font-bold text-ink">
            {booking.bookingCode}
          </Text>
        </View>
        <View className="items-end gap-1">
          <BookingStatusBadge status={booking.status as BookingStatus} highlightCompletion />
          {reviewRating != null && booking.status === BookingStatus.COMPLETED ? (
            <View accessible accessibilityLabel={`${reviewRating} trên 5 sao`}>
              <SubmittedReviewStars rating={reviewRating} />
            </View>
          ) : null}
        </View>
      </View>
      {reason ? (
        <View className="mb-3">
          <EndedReasonNote summary={reason.summary} detail={reason.detail} />
        </View>
      ) : null}
      <BookingDriverCard
        showDriver={false}
        name={booking.driverDisplayName || 'Tài xế RouteShare'}
        vehicleLabel={vehicleLabel}
        vehiclePlate={booking.vehiclePlate}
        avatarUrl={trip?.driver?.avatarUrl ?? booking.driverAvatarUrl}
        vehiclePhotoUrl={booking.vehiclePhotoUrl || trip?.vehicle?.photoUrl}
        vehicleType={savedVehicleType}
      />
      <View className="mb-3 mt-3 overflow-hidden rounded-2xl border border-border bg-surface">
        <HistoryRouteMap booking={booking} trip={trip} />
        <View className="p-4">
          <View className="mb-3 flex-row flex-wrap items-center justify-between gap-2">
            <Text className="text-sm font-semibold text-ink">Hành trình</Text>
            {metrics ? <Text className="shrink text-sm text-muted">{metrics}</Text> : null}
          </View>
          <ItineraryTimeline
            collapsible
            passenger
            points={[
              {
                label: pickupMeetingLabel || requestedPickup || 'Điểm đón trên tuyến',
                departureIso: booking.plannedPickupTime,
                hint: [
                  booking.plannedPickupTime ? 'Hẹn đón' : null,
                  timeHint('Đã đón', booking.boardedAt),
                ]
                  .filter(Boolean)
                  .join(' · '),
              },
              ...rests.map((stop) => ({
                label: stop.stopAddress?.startsWith(stop.stopName)
                  ? stop.stopAddress
                  : [stop.stopName, stop.stopAddress].filter(Boolean).join(', '),
                arrivalIso: stop.plannedArrivalTime,
                departureIso: stop.plannedDepartureTime,
              })),
              {
                label: dropoffMeetingLabel || requestedDropoff || 'Điểm trả trên tuyến',
                arrivalIso: booking.plannedDropoffTime,
                hint: [
                  booking.plannedDropoffTime ? 'Dự kiến' : null,
                  timeHint('Đã xuống xe', booking.alightedAt),
                  dropoffTimeLabel(booking.plannedDropoffTime, booking.alightedAt),
                ]
                  .filter(Boolean)
                  .join(' · '),
              },
            ]}
          />
        </View>
      </View>
      <BookingFareDetails booking={booking} />
    </>
  );
}
