import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Bike, Car } from '@/components/ui/solid-icons';
import { PublishedTrip } from '@/types/published-trip';
import { formatVietnamTimeHm, tripDateWeekdayLabel, tripDepartureLabel } from '@/lib/trip-calendar';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';
import { RouteEndpoints } from '@/components/common/route-endpoints';
import { stopArea } from '@/lib/stop-label';
import { Icon } from '@/components/ui/icon';
import { Badge, RecurringBadge, TripRoleLabel, type BadgeTone } from '@/components/ui/primitives';
import { publishedTripStatusParts } from '@/lib/booking-status-copy';
import { EndedReasonNote } from './ended-reason-note';

function getStatusBadge(status: string): { label: string; tone: BadgeTone } {
  switch (status) {
    case 'PUBLISHED':
      return { label: 'Đã đăng', tone: 'brand' };
    case 'IN_PROGRESS':
      return { label: 'Đang di chuyển', tone: 'info' };
    case 'EXPIRED':
      return { label: 'Hết hạn', tone: 'neutral' };
    case 'DRAFT':
      return { label: 'Bản nháp', tone: 'warning' };
    case 'COMPLETED':
      return { label: 'Hoàn thành', tone: 'neutral' };
    case 'CANCELLED':
      return { label: 'Đã hủy', tone: 'danger' };
    default:
      return { label: status, tone: 'neutral' };
  }
}

interface Props {
  trip: PublishedTrip;
  onOpen: (tripId: string) => void;
  pendingCount?: number;
  flat?: boolean;
  showHistoryRole?: boolean;
}

/** A trip the current user published as a driver. */
export function PublishedTripCard({
  trip,
  onOpen,
  pendingCount = 0,
  flat = false,
  showHistoryRole = false,
}: Props) {
  const statusBadge = getStatusBadge(trip.status);
  const endedReason = publishedTripStatusParts(trip);
  const completed = trip.status === 'COMPLETED';
  const startAt = completed ? trip.actualStartedAt || trip.departureTime : trip.departureTime;
  const endAt = completed
    ? trip.actualCompletedAt || trip.estimatedArrivalTime
    : trip.estimatedArrivalTime;
  const sortedStops = [...(trip.stops ?? [])].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  const originStop = sortedStops.find((s) => s.stopType === 'ORIGIN') || sortedStops[0];
  const destStop =
    sortedStops.find((s) => s.stopType === 'DESTINATION') || sortedStops[sortedStops.length - 1];
  const intermediateStops = sortedStops.filter((s) => s.stopType === 'INTERMEDIATE_STOP');
  const vehicleSummary = trip.vehicle
    ? `${trip.vehicle.make} ${trip.vehicle.model} · ${trip.vehicle.plateNumber}`
    : 'Xe cá nhân';

  return (
    <Pressable
      onPress={() => onOpen(trip.id)}
      accessibilityRole="button"
      accessibilityLabel={`Chuyến bạn lái, ${tripDepartureLabel(startAt)}`}
      className={
        flat
          ? 'bg-surface px-5 py-3 active:bg-surface-muted'
          : 'bg-surface rounded-2xl p-4 border border-neutral-100 mb-3 active:bg-surface-muted'
      }
    >
      {!flat && (
        <View className="flex-row items-center justify-between gap-2">
          <TripRoleLabel isDriver />

          <View className="ml-auto flex-row flex-wrap items-center justify-end gap-2">
            {trip.recurringTemplateId && <RecurringBadge />}
            {trip.status !== 'PUBLISHED' && (
              <Badge label={statusBadge.label} tone={statusBadge.tone} variant="outline" />
            )}
          </View>
        </View>
      )}

      {/* Departure Time & Pending Requests */}
      <View className="flex-row items-start justify-between gap-3 mt-2">
        <View className="flex-1">
          <Text className="text-lg font-bold text-ink">
            {flat ? tripDateWeekdayLabel(startAt) : tripDepartureLabel(startAt)}
            {flat && (showHistoryRole || trip.recurringTemplateId) ? (
              <Text className="text-sm font-medium text-muted">
                {showHistoryRole ? ' · Tài xế' : ''}
                {trip.recurringTemplateId ? ' · Định kỳ' : ''}
              </Text>
            ) : null}
          </Text>
          <Text className="text-xs text-muted mt-0.5">
            {trip.totalDistanceKm > 0
              ? `${trip.totalDistanceKm.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} km · ${trip.totalDurationMinutes} phút · `
              : ''}
            Chia sẻ {trip.totalSeatsOffered} ghế
          </Text>
        </View>
        {flat && trip.status !== 'PUBLISHED' && (
          <Badge label={statusBadge.label} tone={statusBadge.tone} variant="outline" />
        )}
        {pendingCount > 0 && trip.status === 'PUBLISHED' && (
          <View className="flex-row items-center gap-1.5 shrink">
            <PendingRequestBadge count={pendingCount} />
            <Text className="text-muted font-semibold text-xs">chờ duyệt</Text>
          </View>
        )}
      </View>

      {/* Route with rest stops on the connector */}
      <View className={flat ? 'mt-2' : 'mt-3'}>
        <RouteEndpoints
          origin={originStop?.stopName || originStop?.stopAddress || 'Điểm đón'}
          destination={destStop?.stopName || destStop?.stopAddress || 'Điểm đến'}
          originHint={stopArea(originStop)}
          destinationHint={stopArea(destStop)}
          originTime={flat ? formatVietnamTimeHm(startAt) : undefined}
          destinationTime={flat ? formatVietnamTimeHm(endAt) : undefined}
          destinationTimeHint={flat && !completed ? 'Dự kiến' : undefined}
          stops={intermediateStops.map((stop) => ({
            label: stop.stopName || stop.stopAddress,
            hint: stopArea(stop),
          }))}
        />
      </View>

      {/* Vehicle Info */}
      <View
        className={`flex-row items-center justify-between gap-3 ${
          flat ? 'pt-2 mt-2' : 'pt-3 mt-3 border-t border-neutral-100'
        }`}
      >
        <View className="flex-row items-center flex-1 mr-2">
          <Icon
            icon={trip.vehicle?.vehicleType === 'MOTORBIKE' ? Bike : Car}
            size="md"
            tone="muted"
          />
          <Text className="text-sm text-ink font-semibold ml-2 flex-1" numberOfLines={1}>
            {vehicleSummary}
          </Text>
        </View>
        <Icon icon={ChevronRight} size="md" strokeWidth={2.5} tone="muted" />
      </View>

      {!!endedReason && (
        <View className={flat ? 'mt-1.5' : 'mt-3 pt-3 border-t border-neutral-100'}>
          <EndedReasonNote summary={endedReason.summary} detail={endedReason.detail} />
        </View>
      )}
    </Pressable>
  );
}
