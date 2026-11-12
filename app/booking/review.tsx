import React from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookingJourneyMap } from '@/components/booking/booking-journey-map';
import { RequestRecurringEnrollment } from '@/components/recurring/request-recurring-enrollment';
import { BookingJourneyTimeline } from '@/components/booking/booking-journey-timeline';
import { useBookingReview } from '@/hooks/use-booking-review';
import { BookingDriverCard } from '@/components/booking/booking-driver-card';
import { ScreenHeader } from '@/components/ui/screen-header';
import { formatVnd } from '@/lib/cost-estimate';
import { useEmergencyContactsStore } from '@/stores/use-emergency-contacts-store';

export default function BookingReviewScreen() {
  const r = useBookingReview();
  const hasEmergencyContact = useEmergencyContactsStore((s) => s.contacts.length > 0);
  if (!r.validTrip)
    return (
      <SafeAreaView className="flex-1 bg-canvas items-center justify-center">
        <Text>Chuyến đi không hợp lệ.</Text>
      </SafeAreaView>
    );
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Xác nhận chặng đi" onBack={() => r.router.back()} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <View className="bg-white rounded-2xl px-4 py-3 mb-4 border border-gray-100 flex-row items-center justify-between">
          <Text className="font-semibold text-ink">Bạn đang đặt: {r.seats} chỗ</Text>
          <TouchableOpacity
            onPress={() => r.router.navigate('/search')}
            accessibilityRole="button"
            className="min-h-11 justify-center pl-3"
          >
            <Text className="text-brand-700 font-semibold text-xs">Đổi số chỗ / chuyến</Text>
          </TouchableOpacity>
        </View>
        {(r.loading || r.tripLoading) && (
          <View className="p-4 flex-row">
            <ActivityIndicator />
            <Text className="ml-2">Đang kiểm tra chặng và ghế...</Text>
          </View>
        )}
        {r.tripError && (
          <View className="p-4 bg-red-50 rounded-2xl mb-4">
            <Text>Chưa tải được lịch trình tài xế.</Text>
            <TouchableOpacity
              onPress={() => void r.refetchTrip()}
              className="min-h-11 justify-center"
            >
              <Text>Thử lại</Text>
            </TouchableOpacity>
          </View>
        )}
        {r.preview && r.trip && (
          <>
            <BookingJourneyMap trip={r.trip} preview={r.preview} />
            <BookingJourneyTimeline preview={r.preview} stops={r.trip.stops} />
          </>
        )}
        {r.trip?.recurringTemplateId && (
          <TouchableOpacity
            accessibilityRole="button"
            className="min-h-11 mb-3 justify-center"
            onPress={() =>
              r.router.push({
                pathname: '/recurring-schedule',
                params: { templateId: r.trip!.recurringTemplateId! },
              })
            }
          >
            <Text className="font-bold text-brand-700">Xem lịch định kỳ của tài xế</Text>
          </TouchableOpacity>
        )}
        {r.trip?.recurringTemplateId && r.preview && (
          <RequestRecurringEnrollment
            key={r.trip.id}
            templateId={r.trip.recurringTemplateId}
            preview={r.preview}
          />
        )}
        {r.error && (
          <View className="p-4 bg-red-50 rounded-2xl mb-4">
            <Text className="text-red-700">Chưa tải được giá mới nhất</Text>
            <TouchableOpacity
              onPress={() => void r.refetch().catch(() => undefined)}
              className="min-h-11 justify-center"
            >
              <Text className="font-bold text-red-700">Thử lại</Text>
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
      <View className="bg-white px-4 pt-3 pb-2 border-t border-gray-200">
        {r.preview && (
          <>
            <Text className="text-muted">Chi phí dự kiến cho {r.seats} chỗ</Text>
            {r.preview.repeatPassengerDiscountPercent > 0 && (
              <View className="flex-row items-center gap-2">
                <Text className="text-muted line-through">
                  {formatVnd(Math.round(Number(r.preview.originalEstimatedTotalAmount)))}
                </Text>
                <Text className="text-brand-700">
                  Ưu đãi khách quen −{r.preview.repeatPassengerDiscountPercent}%
                </Text>
              </View>
            )}
            <Text className="text-brand-700 font-bold text-xl">
              {formatVnd(Math.round(Number(r.preview.estimatedTotalAmount)))}
            </Text>
            <Text className="text-xs text-muted mt-1 mb-3">
              Còn {r.preview.availableSeatsOnSegment} chỗ trên chặng · Số tiền thực tế được chốt sau
              chuyến đi.
            </Text>
          </>
        )}
        <TouchableOpacity
          disabled={r.submitting || (!r.unknownOutcome && (!r.preview || !r.trip || !!r.tripError))}
          onPress={() => {
            if (hasEmergencyContact) void r.submit();
            else r.router.push({ pathname: '/emergency-contacts', params: { required: '1' } });
          }}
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
