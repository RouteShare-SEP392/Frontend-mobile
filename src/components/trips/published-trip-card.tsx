import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car, ChevronRight, Coffee } from 'lucide-react-native';
import { PublishedTrip } from '@/types/published-trip';
import { tripDepartureLabel } from '@/lib/trip-calendar';
import { colors } from '@/theme/colors';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';
import { RouteEndpoints } from '@/components/common/route-endpoints';
import { stopArea } from '@/lib/stop-label';

function getStatusBadge(status: string) {
  switch (status) {
    case 'PUBLISHED':
      return { label: 'Đã đăng', className: 'bg-brand-50 text-brand-700' };
    case 'IN_PROGRESS':
      return { label: 'Đang di chuyển', className: 'bg-blue-50 text-blue-700' };
    case 'EXPIRED':
      return { label: 'Hết hạn', className: 'bg-gray-100 text-muted' };
    case 'DRAFT':
      return { label: 'Bản nháp', className: 'bg-amber-50 text-amber-700' };
    case 'COMPLETED':
      return { label: 'Đã hoàn tất', className: 'bg-gray-100 text-gray-700' };
    case 'CANCELLED':
      return { label: 'Đã huỷ', className: 'bg-red-50 text-red-700' };
    default:
      return { label: status, className: 'bg-gray-100 text-gray-600' };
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
    <TouchableOpacity
      onPress={() => onOpen(trip.id)}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`Chuyến bạn lái, ${tripDepartureLabel(trip.departureTime)}`}
      className="bg-white rounded-[20px] p-4 border border-gray-100 mb-3"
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
          <View
            className={`px-2.5 py-0.5 rounded-full border ${statusBadge.bg} ${statusBadge.border}`}
          >
            <Text className={`text-[10px] font-bold ${statusBadge.text}`}>{statusBadge.label}</Text>
          </View>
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
            <Coffee size={12} color="#b45309" />
            <Text className="text-xs text-amber-800 ml-1.5 flex-1" numberOfLines={1}>
              {intermediateStops.length} điểm nghỉ:{' '}
              {intermediateStops.map((s) => s.stopName || s.stopAddress).join(' → ')}
            </Text>
          </View>
        )}
      </View>

      {/* Vehicle Info */}
      <View className="flex-row items-center justify-between gap-3 pt-3 mt-3 border-t border-gray-100">
        <View className="flex-row items-center flex-1 mr-2">
          <Car size={13} color={colors.textSecondary} />
          <Text className="text-xs text-muted font-medium ml-1.5 flex-1" numberOfLines={1}>
            {vehicleSummary}
          </Text>
        </View>
        <ChevronRight size={16} color={colors.textSubtle} />
      </View>
    </TouchableOpacity>
  );
}
