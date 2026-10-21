import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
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
      className="mx-5 mt-3 bg-white rounded-[20px] p-4 border border-gray-100"
      accessibilityRole="button"
      accessibilityLabel={`${driver ? 'Chuyến bạn lái' : 'Chuyến bạn đi'}, ${formatTripDateTime(trip.departureAt)}, ${status}`}
    >
      <View className="flex-row items-center justify-between gap-3">
        <Text className="text-xs font-semibold text-brand-700">
          {driver ? 'Bạn là tài xế' : 'Bạn là hành khách'}
        </Text>
        <Text
          className={`text-xs font-semibold px-2 py-1 rounded-lg ${trip.status === 'PENDING' ? 'bg-amber-50 text-amber-800' : 'bg-brand-50 text-brand-700'}`}
        >
          {status}
        </Text>
      </View>
      <Text className="text-base font-bold text-ink mt-3">
        {formatTripDateTime(trip.departureAt)}
      </Text>
      <Text className="text-sm text-ink mt-1 leading-5" numberOfLines={2}>
        {trip.originLabel} → {trip.destinationLabel}
      </Text>
      <View className="flex-row items-center justify-between gap-2 mt-3 pt-3 border-t border-gray-100">
        <Text className="text-xs text-muted flex-1">
          {driver
            ? `Chia sẻ ${trip.seats} ghế · Xem theo chặng`
            : `${trip.driverName} · ${trip.seats} chỗ`}
        </Text>
        {driver && trip.pendingCount != null && trip.pendingCount > 0 && (
          <PendingRequestBadge count={trip.pendingCount} />
        )}
        <ChevronRight size={16} color={colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );
});
