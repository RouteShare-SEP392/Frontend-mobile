import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Car, ChevronLeft, MessageSquare, Star } from 'lucide-react-native';
import { useBookingDetail } from '@/hooks/use-booking-detail';
import { BookingStatusBadge } from '@/components/trips/booking-status-badge';
import { RatingPicker } from '@/components/booking/rating-picker';
import { BookingStatus } from '@/types';
import { formatTripDateTime } from '@/lib/format-date';
import { formatVnd } from '@/lib/cost-estimate';
import { colors } from '@/theme/colors';

/** Detail of a trip the passenger has already booked (from "Chuyến đi"). */
export default function BookingDetailScreen() {
  const b = useBookingDetail();
  const { booking } = b;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      {/* ── Header ── */}
      <View className="flex-row items-center px-2 py-2 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={b.goBack}
          className="w-11 h-11 items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View className="flex-1">
          <Text className="text-base font-bold text-ink">Chi tiết đặt chỗ</Text>
          {booking && <Text className="text-xs text-muted">{booking.tripCode}</Text>}
        </View>
        {booking && (
          <View className="mr-3">
            <BookingStatusBadge status={booking.status} />
          </View>
        )}
      </View>

      {!booking ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-sm text-muted">Không tìm thấy chuyến đi.</Text>
        </View>
      ) : (
        <>
          <ScrollView className="flex-1" contentContainerStyle={styles.content}>
            {/* ── When & route ── */}
            <View className="bg-white rounded-3xl p-5 border border-gray-100 mb-3">
              <Text className="text-xl font-bold text-ink">
                {formatTripDateTime(booking.departureAt)}
              </Text>
              <View className="flex-row mt-4">
                <View className="items-center mr-3 pt-1.5">
                  <View className="w-3 h-3 rounded-full bg-brand-700" />
                  <View className="w-0.5 flex-1 bg-gray-200 my-1" />
                  <View className="w-3 h-3 rounded-sm bg-accent border border-brand-900" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-bold text-muted">ĐIỂM ĐÓN</Text>
                  <Text className="text-sm font-bold text-ink mt-0.5">{booking.originLabel}</Text>
                  {booking.pickupNote && (
                    <Text className="text-xs text-muted mt-0.5">📍 {booking.pickupNote}</Text>
                  )}
                  <Text className="text-xs font-bold text-muted mt-4">ĐIỂM TRẢ</Text>
                  <Text className="text-sm font-bold text-ink mt-0.5">
                    {booking.destinationLabel}
                  </Text>
                </View>
              </View>
            </View>

            {/* ── Driver ── */}
            <View className="bg-white rounded-3xl p-5 border border-gray-100 mb-3">
              <View className="flex-row items-center">
                <View className="w-12 h-12 rounded-full bg-brand-50 items-center justify-center mr-3">
                  <Text className="text-brand-900 font-bold">{booking.driver.initials}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-ink">{booking.driver.name}</Text>
                  <View className="flex-row items-center mt-0.5">
                    <Star size={12} color={colors.star} fill={colors.star} />
                    <Text className="text-xs font-bold text-ink ml-1">{booking.driver.rating}</Text>
                  </View>
                </View>
                {b.isActive && booking.conversationId && (
                  <TouchableOpacity
                    onPress={b.openChat}
                    className="flex-row items-center bg-brand-50 px-3 h-10 rounded-xl"
                    accessibilityRole="button"
                    accessibilityLabel={`Nhắn tin với ${booking.driver.name}`}
                  >
                    <MessageSquare size={15} color={colors.primary} />
                    <Text className="text-xs font-bold text-brand-700 ml-1.5">Nhắn tin</Text>
                  </TouchableOpacity>
                )}
              </View>
              <View className="flex-row items-center justify-between mt-4 pt-3 border-t border-gray-100">
                <View className="flex-row items-center">
                  <Car size={15} color={colors.textSecondary} />
                  <Text className="text-sm text-ink ml-2">{booking.driver.vehicleLabel}</Text>
                </View>
                <View className="bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-200">
                  <Text className="text-xs font-bold text-brand-900">
                    {booking.driver.vehiclePlate}
                  </Text>
                </View>
              </View>
            </View>

            {/* ── Payment ── */}
            <View className="bg-white rounded-3xl p-5 border border-gray-100 mb-3">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Số chỗ</Text>
                <Text className="text-sm font-bold text-ink">{booking.seats}</Text>
              </View>
              <View className="flex-row justify-between mt-2">
                <Text className="text-sm text-muted">Tổng chi phí chia sẻ</Text>
                <Text className="text-base font-bold text-brand-700">
                  {formatVnd(booking.totalPrice)}
                </Text>
              </View>
              {booking.endedReason && (
                <Text className="text-xs text-muted mt-3">{booking.endedReason}</Text>
              )}
            </View>

            {/* ── Rating (completed trips) ── */}
            {booking.status === BookingStatus.COMPLETED && (
              <View className="bg-white rounded-3xl p-5 border border-gray-100 items-center">
                {booking.myRating ? (
                  <>
                    <Text className="text-sm text-muted mb-2">Bạn đã đánh giá tài xế</Text>
                    <RatingPicker value={booking.myRating} readOnly size={24} />
                  </>
                ) : (
                  <>
                    <Text className="text-base font-bold text-ink mb-1">Chuyến đi thế nào?</Text>
                    <Text className="text-xs text-muted mb-3">
                      Đánh giá {booking.driver.name} để giúp người đi sau
                    </Text>
                    <RatingPicker value={b.stars} onChange={b.setStars} />
                    <TouchableOpacity
                      onPress={b.submitRating}
                      disabled={b.stars === 0}
                      className={`mt-4 px-6 py-3 rounded-2xl ${
                        b.stars > 0 ? 'bg-brand-700' : 'bg-gray-300'
                      }`}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: b.stars === 0 }}
                    >
                      <Text className="text-white font-bold text-sm">Gửi đánh giá</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}
          </ScrollView>

          {/* ── Cancel (upcoming trips only) ── */}
          {b.isActive && (
            <View className="bg-white px-4 py-3 border-t border-gray-100">
              <TouchableOpacity
                onPress={b.confirmCancel}
                className="py-3.5 rounded-2xl items-center border border-red-200 bg-red-50"
                accessibilityRole="button"
              >
                <Text className="text-red-600 font-bold text-sm">
                  {booking.status === BookingStatus.PENDING ? 'Hủy yêu cầu đặt chỗ' : 'Hủy chuyến'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
});
