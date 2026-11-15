import { RouteEndpoints } from '@/components/common/route-endpoints';
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Car, ChevronRight, Repeat2, Users } from 'lucide-react-native';
import type { UpcomingTrip } from '@/lib/home-upcoming';
import { formatTripDateTime } from '@/lib/format-date';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';
import { Icon } from '@/components/ui/icon';
import { Badge } from '@/components/ui/primitives';
import { colors } from '@/theme/colors';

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
    <Pressable
      onPress={() => onPress(trip)}
      className="mx-5 mt-3 bg-surface rounded-2xl px-4 py-4 border border-neutral-100 active:bg-surface-muted"
      accessibilityRole="button"
      accessibilityLabel={`${driver ? 'Chuyến bạn lái' : 'Chuyến bạn đi'}, ${formatTripDateTime(trip.departureAt)}, ${status}${trip.isRecurring ? ', Định kỳ' : ''}`}
    >
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <View className="flex-row items-center gap-1.5">
          <Icon icon={driver ? Car : Users} size="xs" tone="muted" />
          <Text className="text-xs font-medium text-muted">
            {driver ? 'Bạn là tài xế' : 'Bạn là hành khách'}
          </Text>
        </View>
        <View className="ml-auto flex-row flex-wrap items-center justify-end gap-2">
          {trip.isRecurring && (
            <View className="flex-row items-center gap-1 rounded-full bg-indigo-50 px-2 py-1">
              <Repeat2 size={12} color={colors.recurring} />
              <Text className="text-xs font-semibold text-indigo-700">Định kỳ</Text>
            </View>
          )}
          <Text
            className={`text-xs font-semibold ${trip.status === 'PENDING' ? 'rounded-lg bg-amber-50 px-2 py-1 text-amber-800' : driver ? 'rounded-lg bg-brand-50 px-2 py-1 text-brand-700' : 'rounded-lg border border-brand-700 px-2 py-1 text-brand-700'}`}
          >
            {status}
          </Text>
        </View>
      </View>
      <Text className="mt-3 mb-3 text-xl font-bold text-ink">
        {formatTripDateTime(trip.departureAt)}
      </Text>
      <RouteEndpoints
        origin={trip.originLabel}
        destination={trip.destinationLabel}
        originHint={trip.originHint}
        destinationHint={trip.destinationHint}
        smallOriginDot
      />
      <View className="flex-row items-center justify-between gap-2 mt-3">
        <View className="flex-row items-center gap-1.5 flex-1">
          <Icon icon={Users} size="xs" tone="muted" />
          <Text className="text-xs text-muted flex-1" numberOfLines={1}>
            {driver ? `Chia sẻ ${trip.seats} ghế` : `${trip.driverName} · ${trip.seats} chỗ`}
          </Text>
        </View>
        {driver && trip.pendingCount != null && trip.pendingCount > 0 && (
          <PendingRequestBadge count={trip.pendingCount} />
        )}
        <Icon icon={ChevronRight} size="sm" tone="subtle" />
      </View>
    </Pressable>
  );
});
