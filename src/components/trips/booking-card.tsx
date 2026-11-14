import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car, ChevronRight, MessageSquare, Star, Users } from 'lucide-react-native';
import { BookingStatus } from '@/types';
import { MyBooking } from '@/types/booking';
import { tripDepartureLabel } from '@/lib/trip-calendar';
import { formatVnd } from '@/lib/cost-estimate';
import { moneyLabel } from '@/lib/fare-breakdown';
import { BookingStatusBadge } from './booking-status-badge';
import { colors } from '@/theme/colors';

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
        <Star size={12} color={colors.star} fill={colors.star} />
        <Text className="text-xs font-bold text-ink ml-0.5">{rating}</Text>
      </View>
    );
  }
  return <Text className="text-xs font-semibold text-brand-700">Xem chi tiết & đánh giá</Text>;
}

export const BookingCard = React.memo(function BookingCard({ booking, onOpen, onOpenChat }: Props) {
  const { conversationId, status } = booking;
  const handleOpen = useCallback(() => onOpen(booking.id), [onOpen, booking.id]);
  const handleChat = useCallback(() => {
    if (conversationId) onOpenChat(conversationId);
  }, [conversationId, onOpenChat]);

  const isActive = status === BookingStatus.PENDING || status === BookingStatus.CONFIRMED;
  const isEnded = !isActive && status !== BookingStatus.COMPLETED;

  return (
    <View className="bg-white rounded-[20px] p-4 mb-3.5 border border-gray-100">
      <TouchableOpacity
        onPress={handleOpen}
        activeOpacity={0.85}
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
        <View className="flex-row items-start justify-between gap-3 mt-3">
          <View className="flex-1">
            <Text className="text-lg font-bold text-ink">
              {tripDepartureLabel(booking.departureAt)}
            </Text>
            <Text className="text-xs text-muted mt-1">Giờ đón dự kiến</Text>
          </View>
          <View className="items-end shrink">
            <Text className="text-[10px] text-muted">
              {booking.fareFinalized ? 'Chi phí cuối cùng' : 'Chi phí dự kiến'}
            </Text>
            <Text
              className={`text-base font-bold ${isEnded && !booking.fareFinalized ? 'text-muted line-through' : 'text-brand-700'}`}
            >
              {booking.fareAmount !== undefined
                ? moneyLabel(booking.fareAmount)
                : formatVnd(Math.round(booking.totalPrice))}
            </Text>
            <Text className="text-xs text-muted mt-0.5">{booking.seats} chỗ</Text>
            {!!booking.collectionLabel && (
              <Text className="text-xs text-muted mt-0.5">{booking.collectionLabel}</Text>
            )}
          </View>
        </View>

        {/* Route */}
        <View className="flex-row mt-3 bg-canvas rounded-2xl p-3.5 border border-gray-200/60">
          <View className="items-center mr-3 pt-1.5">
            <View className="w-2.5 h-2.5 rounded-full bg-brand-700" />
            <View className="w-0.5 flex-1 bg-gray-200 my-1" />
            <View className="w-2.5 h-2.5 rounded-sm bg-accent border border-brand-900" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-ink leading-5" numberOfLines={2}>
              {booking.originLabel}
            </Text>
            {booking.pickupNote && isActive && (
              <Text className="text-xs text-muted mt-1" numberOfLines={2}>
                {booking.pickupNote}
              </Text>
            )}
            <Text className="text-sm font-semibold text-ink leading-5 mt-2" numberOfLines={2}>
              {booking.destinationLabel}
            </Text>
          </View>
        </View>

        {/* Driver + price */}
        <View className="flex-row items-center mt-3 pt-3 border-t border-gray-100">
          <View className="w-9 h-9 rounded-full bg-brand-50 items-center justify-center mr-2.5">
            <Text className="text-brand-900 font-bold text-xs">{booking.driver.initials}</Text>
          </View>
          <View className="flex-1 mr-2">
            <View className="flex-row items-center flex-wrap">
              <Text className="text-sm font-semibold text-ink shrink" numberOfLines={2}>
                {booking.driver.name}
              </Text>
              {booking.driver.rating > 0 && (
                <>
                  <Star
                    size={11}
                    color={colors.star}
                    fill={colors.star}
                    style={{ marginLeft: 6 }}
                  />
                  <Text className="text-xs text-muted ml-0.5">{booking.driver.rating}</Text>
                </>
              )}
            </View>
            <View className="flex-row items-center mt-0.5">
              <Car size={11} color={colors.textSubtle} />
              <Text className="text-xs text-muted ml-1 flex-1 leading-5" numberOfLines={2}>
                {booking.driver.vehicleLabel} · {booking.driver.vehiclePlate}
              </Text>
            </View>
          </View>
          <ChevronRight size={16} color={colors.textSubtle} />
        </View>
      </TouchableOpacity>

      {/* Footer: chat for active trips, rating / reason for history */}
      {(isActive || status === BookingStatus.COMPLETED || booking.endedReason) && (
        <View className="flex-row items-center justify-between mt-3">
          <TouchableOpacity
            onPress={handleOpen}
            activeOpacity={0.85}
            className="flex-1 mr-2 min-h-11 justify-center"
            accessibilityRole="button"
            accessibilityLabel="Xem chi tiết đặt chỗ"
          >
            {status === BookingStatus.COMPLETED ? (
              <RatingLine rating={booking.myRating} />
            ) : isEnded ? (
              <Text className="text-xs text-muted">{booking.endedReason}</Text>
            ) : (
              <Text className="text-xs text-muted">{booking.tripCode}</Text>
            )}
          </TouchableOpacity>

          {isActive && conversationId && (
            <TouchableOpacity
              onPress={handleChat}
              className="flex-row items-center bg-gray-100 px-3 h-11 rounded-xl active:bg-gray-200"
              accessibilityRole="button"
              accessibilityLabel={`Nhắn tin với ${booking.driver.name}`}
            >
              <MessageSquare size={14} color={colors.textSecondary} />
              <Text className="text-xs font-semibold text-gray-700 ml-1.5">Nhắn tin</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
});
