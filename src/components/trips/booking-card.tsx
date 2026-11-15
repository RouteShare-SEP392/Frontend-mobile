import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { MessageSquare, Star, Users } from '@/components/ui/solid-icons';
import { colors } from '@/theme/colors';
import { BookingStatus } from '@/types';
import { MyBooking } from '@/types/booking';
import { tripDepartureLabel } from '@/lib/trip-calendar';
import { formatVnd } from '@/lib/cost-estimate';
import { moneyLabel } from '@/lib/fare-breakdown';
import { RouteEndpoints } from '@/components/common/route-endpoints';
import { BookingStatusBadge } from './booking-status-badge';
import { Icon } from '@/components/ui/icon';

interface Props {
  booking: MyBooking;
  onOpen: (bookingId: string) => void;
  onOpenChat: (conversationId: string) => void;
}

function RatingLine({ rating }: { rating?: number }) {
  if (rating) {
    return (
      <View className="flex-row items-center">
        <Text className="text-xs text-muted mr-1">Bạn đã đánh giá</Text>
        <Icon icon={Star} size="xs" tone="star" filled />
        <Text className="text-xs font-bold text-ink ml-0.5">{rating}</Text>
      </View>
    );
  }
  return <Text className="text-xs font-semibold text-primary">Xem chi tiết & đánh giá</Text>;
}

/** A passenger booking in "Chuyến đi" — flat layout: status, time/fare, route, driver. */
export const BookingCard = React.memo(function BookingCard({ booking, onOpen, onOpenChat }: Props) {
  const { conversationId, status } = booking;
  const handleOpen = useCallback(() => onOpen(booking.id), [onOpen, booking.id]);
  const handleChat = useCallback(() => {
    if (conversationId) onOpenChat(conversationId);
  }, [conversationId, onOpenChat]);

  const isActive = status === BookingStatus.PENDING || status === BookingStatus.CONFIRMED;
  const isEnded = !isActive && status !== BookingStatus.COMPLETED;
  const showChat = isActive && !!conversationId;
  const showFooter = showChat || status === BookingStatus.COMPLETED || !!booking.endedReason;
  const vehicle = [booking.driver.vehicleLabel, booking.driver.vehiclePlate]
    .filter(Boolean)
    .join(' · ');

  return (
    <View className="bg-surface rounded-2xl p-4 mb-3 border border-neutral-100">
      <Pressable
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel={`Chuyến ${tripDepartureLabel(booking.departureAt)}, ${booking.originLabel} đến ${booking.destinationLabel}`}
      >
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-row items-center bg-brand-50 px-2.5 py-1 rounded-full border border-brand-200/60">
            <Users size={13} color={colors.primary} />
            <Text className="text-[11px] font-semibold text-brand-900 ml-1">Bạn là hành khách</Text>
          </View>
          {booking.isRecurringTrip && (
            <Text className="text-xs font-semibold text-indigo-700">Định kỳ</Text>
          )}
          <BookingStatusBadge status={status} />
        </View>

        <View className="flex-row items-start justify-between gap-3 mt-2">
          <View className="flex-1">
            <Text className="text-lg font-bold text-ink">
              {tripDepartureLabel(booking.departureAt)}
            </Text>
            <Text className="text-xs text-muted mt-0.5">Giờ đón dự kiến · {booking.seats} chỗ</Text>
          </View>
          <View className="items-end shrink">
            <Text
              className={`text-base font-bold ${isEnded && !booking.fareFinalized ? 'text-muted line-through' : 'text-primary'}`}
            >
              {booking.fareAmount !== undefined
                ? moneyLabel(booking.fareAmount)
                : formatVnd(Math.round(booking.totalPrice))}
            </Text>
            <Text className="text-[11px] text-muted">
              {booking.collectionLabel ||
                (booking.fareFinalized ? 'Chi phí cuối cùng' : 'Chi phí dự kiến')}
            </Text>
          </View>
        </View>

        <View className="mt-3">
          <RouteEndpoints
            origin={booking.originLabel}
            destination={booking.destinationLabel}
            originHint={isActive ? booking.pickupNote : undefined}
            passenger
          />
        </View>

        <View className="flex-row items-center mt-3">
          <View className="w-8 h-8 rounded-full bg-primary-soft items-center justify-center mr-2.5">
            <Text className="text-primary font-bold text-xs">{booking.driver.initials}</Text>
          </View>
          <View className="flex-1 mr-2">
            <View className="flex-row items-center">
              <Text className="text-sm font-semibold text-ink shrink" numberOfLines={1}>
                {booking.driver.name}
              </Text>
              {booking.driver.rating > 0 && (
                <>
                  <Icon icon={Star} size="xs" tone="star" filled style={{ marginLeft: 6 }} />
                  <Text className="text-xs text-muted ml-0.5">{booking.driver.rating}</Text>
                </>
              )}
            </View>
            {!!vehicle && (
              <Text className="text-xs text-muted" numberOfLines={1}>
                {vehicle}
              </Text>
            )}
          </View>
          {!showFooter && <Icon icon={ChevronRight} size="sm" tone="subtle" />}
        </View>
      </Pressable>

      {/* Footer: chat for active trips, rating / reason for history */}
      {showFooter && (
        <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-neutral-100">
          <Pressable
            onPress={handleOpen}
            className="flex-1 mr-2 min-h-11 justify-center"
            accessibilityRole="button"
            accessibilityLabel="Xem chi tiết đặt chỗ"
          >
            {status === BookingStatus.COMPLETED ? (
              <RatingLine rating={booking.myRating} />
            ) : isEnded ? (
              <Text className="text-xs text-muted">{booking.endedReason}</Text>
            ) : (
              <Text className="text-xs font-semibold text-primary">Xem chi tiết</Text>
            )}
          </Pressable>

          {showChat && (
            <Pressable
              onPress={handleChat}
              className="flex-row items-center bg-surface-muted px-3 h-11 rounded-xl active:bg-neutral-200"
              accessibilityRole="button"
              accessibilityLabel={`Nhắn tin với ${booking.driver.name}`}
            >
              <Icon icon={MessageSquare} size="xs" tone="muted" />
              <Text className="text-xs font-semibold text-ink ml-1.5">Nhắn tin</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
});
