/* eslint-disable import/namespace */
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// eslint-disable-next-line import/namespace
import { BookingJourneyMap } from '@/components/booking/booking-journey-map';
import { RequestRecurringEnrollment } from '@/components/recurring/request-recurring-enrollment';
import { BookingJourneyTimeline } from '@/components/booking/booking-journey-timeline';
import { useBookingReview } from '@/hooks/use-booking-review';
import { BookingDriverCard } from '@/components/booking/booking-driver-card';
import { formatVnd } from '@/lib/cost-estimate';
import { ChevronLeft, Tag } from 'lucide-react-native';
import { colors } from '@/theme/colors';

const vietnamDate = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export default function BookingReviewScreen() {
  const r = useBookingReview();
  const [today] = useState(() => vietnamDate.format(Date.now()));
  const pickupTime = Date.parse(r.preview?.plannedPickupTime ?? '');
  const pickupDate = Number.isFinite(pickupTime) ? vietnamDate.format(pickupTime) : null;
  if (!r.validTrip)
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center">
        <Text>Chuyến đi không hợp lệ.</Text>
      </SafeAreaView>
    );
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="px-4 py-3 bg-white border-b border-gray-100 flex-row items-center">
        <TouchableOpacity
          onPress={() => r.router.back()}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50 self-start"
        >
          <ChevronLeft size={24} color="#16634b" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-ink ml-3">Xác nhận chặng đi</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <View className="bg-white rounded-3xl p-4 mb-4 border border-gray-100">
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <Text className="font-bold text-lg text-ink">Chặng của bạn</Text>
            {pickupDate && (
              <Text className="text-sm font-semibold text-muted">
                {pickupDate === today ? 'Hôm nay' : pickupDate}
              </Text>
            )}
          </View>
          <Text className="font-semibold text-brand-700 mt-2">Bạn đang đặt: {r.seats} chỗ</Text>
          <Text className="text-ink mt-2">
            {r.pickup.label} → {r.dropoff.label}
          </Text>
        </View>
        {(r.loading || r.tripLoading) && (
          <View className="p-4 flex-row">
            <ActivityIndicator />
            <Text className="ml-2 text-ink">Đang kiểm tra chặng và ghế...</Text>
          </View>
        )}
        {r.tripError && (
          <View className="p-4 bg-danger-soft rounded-2xl mb-4 border border-danger/40">
            <Text className="text-danger">Chưa tải được lịch trình tài xế.</Text>
            <TouchableOpacity
              onPress={() => void r.refetchTrip()}
              className="min-h-11 justify-center"
            >
              <Text className="font-bold text-danger">Thử lại</Text>
            </TouchableOpacity>
          </View>
        )}
        {r.trip?.recurringTemplateId && r.preview && (
          <RequestRecurringEnrollment
            key={r.trip.id}
            templateId={r.trip.recurringTemplateId}
            preview={r.preview}
            onContinue={() => void r.refetch().catch(() => undefined)}
          />
        )}
        {r.preview && r.trip && (
          <>
            <BookingJourneyMap trip={r.trip} preview={r.preview} />
            <BookingJourneyTimeline preview={r.preview} stops={r.trip.stops} />
          </>
        )}
        {r.error && (
          <View className="p-4 bg-red-50 rounded-2xl mb-4">
            <Text className="text-red-700">
              {CombinedGraphQLErrors.is(r.error)
                ? (r.error.errors.find(({ message }) => message.startsWith('Trùng lịch đặt chỗ:'))
                    ?.message ?? 'Chưa tải được giá mới nhất')
                : 'Chưa tải được giá mới nhất'}
            </Text>
            <TouchableOpacity
              onPress={() => void r.refetch().catch(() => undefined)}
              className="min-h-11 justify-center"
            >
              <Text className="font-bold text-danger">Thử lại</Text>
            </TouchableOpacity>
          </View>
        )}
        {r.trip && (
          <>
            <BookingDriverCard
              name={r.trip.driver?.fullName || 'Tài xế RouteShare'}
              vehicleLabel={[r.trip.vehicle?.make, r.trip.vehicle?.model].filter(Boolean).join(' ')}
              vehiclePlate={r.trip.vehicle?.plateNumber}
              avatarUrl={r.trip.driver?.avatarUrl}
              vehiclePhotoUrl={r.trip.vehicle?.photoUrl}
            />
            <Text className="text-muted px-1 mb-4">
              {r.trip.isInstantBooking
                ? 'Tự động xác nhận khi đủ điều kiện'
                : 'Tài xế sẽ xem và duyệt yêu cầu của bạn'}
            </Text>
          </>
        )}
      </ScrollView>
      <View className="gap-3 border-t border-gray-100 bg-white px-4 pb-2 pt-3">
        {r.preview && (
          <>
            <View className="flex-row items-end justify-between gap-3">
              <View className="flex-1 gap-1">
                <Text className="text-sm font-semibold text-ink">Dự kiến · {r.seats} chỗ</Text>
                <Text className="text-xs text-muted">
                  Còn {r.preview.availableSeatsOnSegment} chỗ trên chặng
                </Text>
              </View>
              <View className="shrink-0 items-end gap-1">
                {r.preview.repeatPassengerDiscountPercent > 0 && (
                  <View className="flex-row items-center gap-2">
                    <Text className="text-xs text-muted line-through">
                      {formatVnd(Math.round(Number(r.preview.originalEstimatedTotalAmount)))}
                    </Text>
                    <View
                      accessible
                      accessibilityLabel={`Ưu đãi khách quen giảm ${r.preview.repeatPassengerDiscountPercent}%`}
                      className="flex-row items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5"
                    >
                      <Tag size={12} color={colors.primary} />
                      <Text className="text-xs font-bold text-brand-700">
                        Khách quen −{r.preview.repeatPassengerDiscountPercent}%
                      </Text>
                    </View>
                  </View>
                )}
                <Text className="text-xl font-bold text-brand-700">
                  {formatVnd(Math.round(Number(r.preview.estimatedTotalAmount)))}
                </Text>
              </View>
            </View>
          </>
        )}
        <TouchableOpacity
          disabled={r.submitting || (!r.unknownOutcome && (!r.preview || !r.trip || !!r.tripError))}
          onPress={() => void r.submit()}
          className={`min-h-12 rounded-2xl items-center justify-center ${r.preview && r.trip && !r.tripError && !r.submitting ? 'bg-brand-700' : 'bg-gray-300'}`}
          accessibilityRole="button"
          accessibilityLabel="Gửi yêu cầu đặt chỗ"
        >
          <Text className="text-white font-bold">
            {r.submitting
              ? 'Đang gửi yêu cầu...'
              : r.unknownOutcome
                ? 'Kiểm tra lại'
                : `Đặt ${r.seats} chỗ`}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
