import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { Car, Coffee } from '@/components/ui/solid-icons';
import { PublishedTrip } from '@/types/published-trip';
import { tripDepartureLabel } from '@/lib/trip-calendar';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';
import { RouteEndpoints } from '@/components/common/route-endpoints';
import { stopArea } from '@/lib/stop-label';
import { Icon } from '@/components/ui/icon';
import { Badge, type BadgeTone } from '@/components/ui/primitives';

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
      return { label: 'Đã hoàn tất', tone: 'neutral' };
    case 'CANCELLED':
      return { label: 'Đã huỷ', tone: 'danger' };
    default:
      return { label: status, tone: 'neutral' };
  }
}

interface Props {
  trip: PublishedTrip;
  onOpen: (tripId: string) => void;
  pendingCount?: number;
}

/** A trip the current user published as a driver. */
export function PublishedTripCard({ trip, onOpen, pendingCount = 0 }: Props) {
  const statusBadge = getStatusBadge(trip.status);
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
      accessibilityLabel={`Chuyến bạn lái, ${tripDepartureLabel(trip.departureTime)}`}
      className="bg-surface rounded-2xl p-4 border border-neutral-100 mb-3 active:bg-surface-muted"
    >
      {/* Top Bar: Role & Status */}
      <View className="flex-row items-center justify-between gap-2">
        <View className="flex-row items-center bg-brand-50 px-2.5 py-1 rounded-full border border-brand-200/60">
          <ShieldCheck size={13} color={colors.primary} />
          <Text className="text-[11px] font-semibold text-brand-900 ml-1">Bạn là tài xế</Text>
        </View>

        {trip.recurringTemplateId && (
          <Text className="text-xs font-semibold text-indigo-700">Định kỳ</Text>
        )}
        {trip.status !== 'PUBLISHED' && (
          <Text
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge.className}`}
          >
            {statusBadge.label}
          </Text>
        )}
      </View>

      {/* Departure Time & Pending Requests */}
      <View className="flex-row items-start justify-between gap-3 mt-2">
        <View className="flex-1">
          <Text className="text-lg font-bold text-ink">
            {tripDepartureLabel(trip.departureTime)}
          </Text>
          <Text className="text-xs text-muted mt-0.5">
            {trip.totalDistanceKm > 0
              ? `${trip.totalDistanceKm.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} km · ${trip.totalDurationMinutes} phút · `
              : ''}
            Chia sẻ {trip.totalSeatsOffered} ghế
          </Text>
        </View>
        {pendingCount > 0 && trip.status === 'PUBLISHED' && (
          <View className="flex-row items-center gap-1.5 shrink">
            <PendingRequestBadge count={pendingCount} />
            <Text className="text-muted font-semibold text-xs">chờ duyệt</Text>
          </View>
        )}
      </View>

      {/* Route & Rest Stops */}
      <View className="mt-3">
        <RouteEndpoints
          origin={originStop?.stopName || originStop?.stopAddress || 'Điểm đón'}
          destination={destStop?.stopName || destStop?.stopAddress || 'Điểm đến'}
          originHint={stopArea(originStop)}
          destinationHint={stopArea(destStop)}
        />
        {intermediateStops.length > 0 && (
          <View className="flex-row items-center mt-2">
            <Icon icon={Coffee} size="xs" tone="warning-strong" />
            <Text className="text-xs text-warning-strong ml-1.5 flex-1" numberOfLines={1}>
              {intermediateStops.length} điểm nghỉ:{' '}
              {intermediateStops.map((s) => s.stopName || s.stopAddress).join(' → ')}
            </Text>
          </View>
        )}
      </View>

      {/* Vehicle Info */}
      <View className="flex-row items-center justify-between gap-3 pt-3 mt-3 border-t border-neutral-100">
        <View className="flex-row items-center flex-1 mr-2">
          <Icon icon={Car} size="xs" tone="muted" />
          <Text className="text-xs text-muted font-medium ml-1.5 flex-1" numberOfLines={1}>
            {vehicleSummary}
          </Text>
        </View>
        <Icon icon={ChevronRight} size="sm" tone="subtle" />
      </View>
    </Pressable>
  );
}
