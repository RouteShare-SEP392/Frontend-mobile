import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car, MessageSquare, Star } from 'lucide-react-native';
import { BookingStatus } from '@/types';
import { MyBooking } from '@/types/booking';
import { tripDepartureLabel } from '@/lib/trip-calendar';
import { formatVnd } from '@/lib/cost-estimate';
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
  return <Text className="text-xs font-semibold text-amber-600">Chưa đánh giá tài xế</Text>;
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
    <View className="bg-white rounded-3xl p-4 mb-3 border border-gray-100">
      <TouchableOpacity
        onPress={handleOpen}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`Chuyến ${tripDepartureLabel(booking.departureAt)}, ${booking.originLabel} đến ${booking.destinationLabel}`}
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-xl font-bold text-ink flex-1 mr-2">
            {tripDepartureLabel(booking.departureAt)}
          </Text>
          <BookingStatusBadge status={status} />
        </View>

        <Text className="text-xs font-medium text-gray-600 mt-1">Bạn là hành khách</Text>

        {/* Route */}
        <View className="flex-row mt-3">
          <View className="items-center mr-3 pt-1.5">
            <View className="w-2.5 h-2.5 rounded-full bg-brand-700" />
            <View className="w-0.5 flex-1 bg-gray-200 my-1" />
            <View className="w-2.5 h-2.5 rounded-sm bg-accent border border-brand-900" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-ink" numberOfLines={1}>
              {booking.originLabel}
            </Text>
            {booking.pickupNote && isActive && (
              <Text className="text-xs text-muted" numberOfLines={1}>
                {booking.pickupNote}
              </Text>
            )}
            <Text className="text-sm font-semibold text-ink mt-2" numberOfLines={1}>
              {booking.destinationLabel}
            </Text>
          </View>
        </View>

        {/* Driver + price */}
        <View className="flex-row items-center mt-3 pt-3 border-t border-gray-100">
          <View className="w-9 h-9 rounded-full bg-brand-50 items-center justify-center mr-2.5">
            <Text className="text-brand-900 font-bold text-xs">{booking.driver.initials}</Text>
          </View>
          <View className="flex-1">
            <View className="flex-row items-center">
              <Text className="text-sm font-semibold text-ink">{booking.driver.name}</Text>
              <Star size={11} color={colors.star} fill={colors.star} style={{ marginLeft: 6 }} />
              <Text className="text-xs text-muted ml-0.5">{booking.driver.rating}</Text>
            </View>
            <View className="flex-row items-center mt-0.5">
              <Car size={11} color={colors.textSubtle} />
              <Text className="text-xs text-muted ml-1" numberOfLines={1}>
                {booking.driver.vehicleLabel} · {booking.driver.vehiclePlate}
              </Text>
            </View>
          </View>
          <View className="items-end">
            <Text
              className={`text-sm font-bold ${isEnded ? 'text-muted line-through' : 'text-ink'}`}
            >
              {formatVnd(booking.totalPrice)}
            </Text>
            <Text className="text-xs text-muted">{booking.seats} chỗ</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Footer: chat for active trips, rating / reason for history */}
      {(isActive || status === BookingStatus.COMPLETED || booking.endedReason) && (
        <View className="flex-row items-center justify-between mt-3">
          <TouchableOpacity onPress={handleOpen} activeOpacity={0.85} className="flex-1 mr-2">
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
