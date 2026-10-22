import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car, ChevronRight, Users } from 'lucide-react-native';
import type { UpcomingTrip } from '@/lib/home-upcoming';
import { formatTripDateTime } from '@/lib/format-date';
import { colors } from '@/theme/colors';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';

export const UpcomingTripCard = React.memo(function UpcomingTripCard({
  trip,
  onPress,
}: {
  trip: UpcomingTrip;
  onPress: (trip: UpcomingTrip) => void;
}) {
  const driver = trip.kind === 'driver';
  const status = driver
    ? 'Đã đăng'
    : trip.status === 'PENDING'
      ? 'Chờ tài xế duyệt'
      : 'Đã xác nhận';
  return (
    <TouchableOpacity
      onPress={() => onPress(trip)}
      activeOpacity={0.85}
      className="mx-5 mt-3 bg-white rounded-[22px] px-4 py-4 border border-gray-100"
      accessibilityRole="button"
      accessibilityLabel={`${driver ? 'Chuyến bạn lái' : 'Chuyến bạn đi'}, ${formatTripDateTime(trip.departureAt)}, ${status}`}
    >
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-row items-center gap-1.5">
          {driver ? (
            <Car size={14} color={colors.textSecondary} />
          ) : (
            <Users size={14} color={colors.textSecondary} />
          )}
          <Text className="text-xs font-medium text-muted">
            {driver ? 'Bạn là tài xế' : 'Bạn là hành khách'}
          </Text>
        </View>
        <Text
          className={`text-xs font-semibold px-2 py-1 rounded-lg ${trip.status === 'PENDING' ? 'bg-amber-50 text-amber-800' : 'bg-brand-50 text-brand-700'}`}
        >
          {status}
        </Text>
      </View>
      <Text className="text-xl font-bold text-ink mt-3 mb-3">
        {formatTripDateTime(trip.departureAt)}
      </Text>
      <View className="gap-2">
        <View className="flex-row items-start gap-2.5">
          <View className="w-2 h-2 rounded-full bg-brand-700 mt-1.5" />
          <Text className="text-sm text-ink flex-1 leading-5" numberOfLines={2}>
            {trip.originLabel}
          </Text>
        </View>
        <View className="flex-row items-start gap-2.5">
          <View className="w-2 h-2 rounded-full border border-gray-400 mt-1.5" />
          <Text className="text-sm text-ink flex-1 leading-5" numberOfLines={2}>
            {trip.destinationLabel}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center justify-between gap-2 mt-3 pt-3 border-t border-gray-100">
        <View className="flex-row items-center gap-1.5 flex-1">
          <Users size={13} color={colors.textSecondary} />
          <Text className="text-xs text-muted flex-1" numberOfLines={1}>
            {driver ? `Chia sẻ ${trip.seats} ghế` : `${trip.driverName} · ${trip.seats} chỗ`}
          </Text>
        </View>
        {driver && trip.pendingCount != null && trip.pendingCount > 0 && (
          <PendingRequestBadge count={trip.pendingCount} />
        )}
        <View className="flex-row items-center gap-0.5">
          <Text className="text-xs font-semibold text-brand-700">Chi tiết</Text>
          <ChevronRight size={15} color={colors.primary} />
        </View>
      </View>
    </TouchableOpacity>
  );
});
