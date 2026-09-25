import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Car, MessageSquare, Star } from 'lucide-react-native';
import { BookingStatus } from '@/types';
import { MyBooking } from '@/types/booking';
import { formatTripDateTime } from '@/lib/format-date';
import { formatVnd } from '@/lib/cost-estimate';
import { BookingStatusBadge } from './booking-status-badge';

interface Props {
  booking: MyBooking;
  onOpenChat: (conversationId: string) => void;
}

function RatingLine({ rating }: { rating?: number }) {
  if (rating) {
    return (
      <View className="flex-row items-center">
        <Text className="text-xs text-gray-500 mr-1">Bạn đã đánh giá</Text>
        <Star size={12} color="#f59e0b" fill="#f59e0b" />
        <Text className="text-xs font-bold text-gray-700 ml-0.5">{rating}</Text>
      </View>
    );
  }
  return <Text className="text-xs font-semibold text-amber-600">Chưa đánh giá tài xế</Text>;
}

export const BookingCard = React.memo(function BookingCard({ booking, onOpenChat }: Props) {
  const { conversationId, status } = booking;
  const handleChat = useCallback(() => {
    if (conversationId) onOpenChat(conversationId);
  }, [conversationId, onOpenChat]);

  const isActive = status === BookingStatus.PENDING || status === BookingStatus.CONFIRMED;
  const isEnded = !isActive && status !== BookingStatus.COMPLETED;

  return (
    <View className="bg-white rounded-3xl p-4 mb-3 border border-gray-100">
      <View className="flex-row items-center justify-between">
        <Text className="text-base font-bold text-gray-900">
          {formatTripDateTime(booking.departureAt)}
        </Text>
        <BookingStatusBadge status={status} />
      </View>

      {/* Route */}
      <View className="flex-row mt-3">
        <View className="items-center mr-3 pt-1.5">
          <View className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          <View className="w-0.5 flex-1 bg-gray-200 my-1" />
          <View className="w-2.5 h-2.5 rounded-sm bg-orange-500" />
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-gray-800" numberOfLines={1}>
            {booking.originLabel}
          </Text>
          {booking.pickupNote && isActive && (
            <Text className="text-[11px] text-gray-400" numberOfLines={1}>
              {booking.pickupNote}
            </Text>
          )}
          <Text className="text-sm font-semibold text-gray-800 mt-2" numberOfLines={1}>
            {booking.destinationLabel}
          </Text>
        </View>
      </View>

      {/* Driver + price */}
      <View className="flex-row items-center mt-3 pt-3 border-t border-gray-100">
        <View className="w-9 h-9 rounded-full bg-emerald-100 items-center justify-center mr-2.5">
          <Text className="text-emerald-800 font-bold text-xs">{booking.driver.initials}</Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className="text-sm font-semibold text-gray-900">{booking.driver.name}</Text>
            <Star size={11} color="#f59e0b" fill="#f59e0b" style={{ marginLeft: 6 }} />
            <Text className="text-xs text-gray-600 ml-0.5">{booking.driver.rating}</Text>
          </View>
          <View className="flex-row items-center mt-0.5">
            <Car size={11} color="#9ca3af" />
            <Text className="text-[11px] text-gray-400 ml-1" numberOfLines={1}>
              {booking.driver.vehicleLabel} · {booking.driver.vehiclePlate}
            </Text>
          </View>
        </View>
        <View className="items-end">
          <Text
            className={`text-sm font-bold ${isEnded ? 'text-gray-400 line-through' : 'text-gray-900'}`}
          >
            {formatVnd(booking.totalPrice)}
          </Text>
          <Text className="text-[11px] text-gray-400">{booking.seats} chỗ</Text>
        </View>
      </View>

      {/* Footer: chat for active trips, rating / reason for history */}
      {(isActive || status === BookingStatus.COMPLETED || booking.endedReason) && (
        <View className="flex-row items-center justify-between mt-3">
          {status === BookingStatus.COMPLETED ? (
            <RatingLine rating={booking.myRating} />
          ) : isEnded ? (
            <Text className="text-xs text-gray-500">{booking.endedReason}</Text>
          ) : (
            <Text className="text-xs text-gray-400">{booking.tripCode}</Text>
          )}

          {isActive && conversationId && (
            <TouchableOpacity
              onPress={handleChat}
              className="flex-row items-center bg-emerald-50 px-3 h-9 rounded-xl active:bg-emerald-100"
              accessibilityRole="button"
              accessibilityLabel={`Nhắn tin với ${booking.driver.name}`}
            >
              <MessageSquare size={14} color="#059669" />
              <Text className="text-xs font-bold text-emerald-700 ml-1.5">Nhắn tin</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
});
