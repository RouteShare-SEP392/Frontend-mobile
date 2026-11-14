import { RouteMarker } from '@/components/common/route-marker';
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car, ChevronRight, Coffee, ShieldCheck, Users } from 'lucide-react-native';
import { PublishedTrip } from '@/types/published-trip';
import { tripDepartureLabel } from '@/lib/trip-calendar';
import { colors } from '@/theme/colors';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';
import { stopArea } from '@/lib/stop-label';

function getStatusBadge(status: string) {
  switch (status) {
    case 'PUBLISHED':
      return {
        label: 'Đã đăng',
        bg: 'bg-emerald-50',
        text: 'text-emerald-800',
        border: 'border-emerald-200',
      };
    case 'IN_PROGRESS':
      return {
        label: 'Đang di chuyển',
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
      };
    case 'EXPIRED':
      return {
        label: 'Hết hạn',
        bg: 'bg-gray-100',
        text: 'text-gray-600',
        border: 'border-gray-200',
      };
    case 'DRAFT':
      return {
        label: 'Bản nháp',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
      };
    case 'COMPLETED':
      return {
        label: 'Đã hoàn tất',
        bg: 'bg-gray-100',
        text: 'text-gray-700',
        border: 'border-gray-200',
      };
    case 'CANCELLED':
      return {
        label: 'Đã huỷ',
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
      };
    default:
      return {
        label: status,
        bg: 'bg-gray-50',
        text: 'text-gray-600',
        border: 'border-gray-200',
      };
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

  return (
    <TouchableOpacity
      onPress={() => onOpen(trip.id)}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`Chuyến bạn lái, ${tripDepartureLabel(trip.departureTime)}`}
      className="bg-white rounded-[20px] p-4 border border-gray-100 mb-3.5"
    >
      {/* Top Bar: Driver Role Chip & Status */}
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

      {/* Departure Time & Distance */}
      <View className="flex-row items-start justify-between gap-3 mt-3 mb-1">
        <View className="flex-1">
          <Text className="text-lg font-bold text-ink">
            {tripDepartureLabel(trip.departureTime)}
          </Text>
          {trip.totalDistanceKm > 0 && (
            <Text className="text-xs text-muted mt-1">
              {trip.totalDistanceKm.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} km ·{' '}
              {trip.totalDurationMinutes} phút
            </Text>
          )}
        </View>
        <View className="items-end shrink">
          {pendingCount > 0 && trip.status === 'PUBLISHED' && (
            <View className="flex-row items-center gap-1.5">
              <PendingRequestBadge count={pendingCount} />
              <Text className="text-muted font-semibold text-xs">chờ duyệt</Text>
            </View>
          )}
        </View>
      </View>

      {/* Route & Timeline */}
      <View className="my-2 bg-canvas rounded-2xl p-3.5 border border-gray-200/60">
        <View className="flex-row">
          {/* Vertical axis */}
          <View className="items-center mr-2.5 pt-1 pb-1">
            <RouteMarker kind="origin" surfaceColor={colors.canvas} />
            <View className="w-0.5 flex-1 bg-gray-200 my-0.5 items-center justify-center min-h-[14px]">
              {intermediateStops.length > 0 && (
                <View className="w-2 h-2 rounded-full bg-amber-500 border border-white" />
              )}
            </View>
            <RouteMarker kind="destination" surfaceColor={colors.canvas} />
          </View>

          {/* Stop details */}
          <View className="flex-1 justify-between gap-2">
            <View>
              <Text className="text-sm font-semibold text-ink leading-5" numberOfLines={2}>
                {originStop?.stopName || originStop?.stopAddress || 'Điểm đón'}
              </Text>
              {stopArea(originStop) && (
                <Text className="text-xs text-muted leading-4" numberOfLines={1}>
                  {stopArea(originStop)}
                </Text>
              )}
            </View>

            {intermediateStops.length > 0 && (
              <View className="flex-row items-center bg-amber-50 px-2 py-1 rounded-md border border-amber-200/70">
                <Coffee size={11} color="#b45309" />
                <Text
                  className="text-[11px] font-medium text-amber-900 ml-1.5 flex-1 leading-4"
                  numberOfLines={2}
                >
                  {intermediateStops.map((s) => s.stopName || s.stopAddress).join(' → ')}
                </Text>
              </View>
            )}

            <View>
              <Text className="text-sm font-semibold text-ink leading-5" numberOfLines={2}>
                {destStop?.stopName || destStop?.stopAddress || 'Điểm đến'}
              </Text>
              {stopArea(destStop) && (
                <Text className="text-xs text-muted leading-4" numberOfLines={1}>
                  {stopArea(destStop)}
                </Text>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Vehicle & Seats & Pricing Info */}
      <View className="flex-row items-center justify-between gap-3 pt-3 mt-1 border-t border-gray-100">
        <View className="flex-row items-center flex-1 mr-2">
          <Car size={13} color={colors.textSecondary} />
          <Text
            className="text-xs text-muted font-medium ml-1.5 flex-1 leading-5"
            numberOfLines={2}
          >
            {trip.vehicle
              ? `${trip.vehicle.make} ${trip.vehicle.model}\n${trip.vehicle.plateNumber}`
              : 'Xe cá nhân'}
          </Text>
        </View>

        <View className="flex-row items-center">
          <View className="items-end mr-2 gap-1">
            {trip.pricing && (
              <Text className="text-sm font-bold text-brand-700">
                {trip.pricing.baseCostPerKm.toLocaleString('vi-VN')} đ/km
              </Text>
            )}
            <View className="flex-row items-center gap-1">
              <Users size={12} color={colors.textSecondary} />
              <Text className="text-xs text-muted">Chia sẻ {trip.totalSeatsOffered} ghế</Text>
            </View>
          </View>

          <ChevronRight size={16} color={colors.textSubtle} />
        </View>
      </View>
    </TouchableOpacity>
  );
}
