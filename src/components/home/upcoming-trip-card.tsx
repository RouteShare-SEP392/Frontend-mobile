import { RouteEndpoints } from '@/components/common/route-endpoints';
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronRight, Users } from 'lucide-react-native';
import type { UpcomingTrip } from '@/lib/home-upcoming';
import { formatTripDateTime } from '@/lib/format-date';
import { PendingRequestBadge } from '@/components/booking/pending-request-badge';
import { Icon } from '@/components/ui/icon';
import { Badge, RecurringBadge, TripRoleLabel } from '@/components/ui/primitives';

export const UpcomingTripCard = React.memo(function UpcomingTripCard({
  trip,
  onPress,
}: {
  trip: UpcomingTrip;
  onPress: (trip: UpcomingTrip) => void;
}) {
  const driver = trip.kind === 'driver';
  const dateTime = formatTripDateTime(trip.departureAt);
  const status = driver
    ? trip.canStart
      ? 'Có thể bắt đầu'
      : 'Đã đăng'
    : trip.status === 'PENDING'
      ? 'Chờ tài xế duyệt'
      : 'Đã xác nhận';
  return (
    <Pressable
      onPress={() => onPress(trip)}
      className="mx-5 mt-3 bg-surface rounded-2xl px-4 py-4 border border-neutral-100 active:bg-surface-muted"
      accessibilityRole="button"
      accessibilityLabel={`${driver ? 'Chuyến bạn lái' : 'Chuyến bạn đi'}, ${dateTime}, ${status}${trip.isRecurring ? ', Định kỳ' : ''}, ${trip.originLabel} đến ${trip.destinationLabel}`}
    >
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <TripRoleLabel isDriver={driver} />
        <View className="ml-auto flex-row flex-wrap items-center justify-end gap-2">
          {trip.isRecurring && <RecurringBadge />}
          <Badge
            label={status}
            tone={!driver && trip.status === 'PENDING' ? 'warning' : 'brand'}
            variant="outline"
          />
        </View>
      </View>
      <View className="mt-3 rounded-xl border border-border px-3 py-2.5">
        <Text className="mb-2 text-lg font-bold text-primary">{dateTime}</Text>
        <RouteEndpoints
          origin={trip.originLabel}
          destination={trip.destinationLabel}
          originHint={trip.originHint}
          destinationHint={trip.destinationHint}
          smallOriginDot
        />
      </View>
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
