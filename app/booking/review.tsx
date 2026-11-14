import { ScrollView, Text, Pressable, View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LoadingState } from '@/components/ui/states';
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
        <View className="bg-surface rounded-2xl px-4 py-3 mb-4 border border-border flex-row items-center justify-between">
          <Text className="font-semibold text-ink">Bạn đang đặt: {r.seats} chỗ</Text>
          <Pressable
            onPress={() => r.router.navigate('/search')}
            accessibilityRole="button"
            className="min-h-11 justify-center pl-3"
          >
            <Text className="text-primary font-semibold text-xs">Đổi số chỗ / chuyến</Text>
          </Pressable>
        </View>
        {(r.loading || r.tripLoading) && <LoadingState message="Đang kiểm tra chặng và ghế..." />}
        {r.tripError && (
          <View className="p-4 bg-danger-soft rounded-2xl mb-4 border border-danger/40">
            <Text className="text-danger">Chưa tải được lịch trình tài xế.</Text>
            <Pressable onPress={() => void r.refetchTrip()} className="min-h-11 justify-center">
              <Text className="font-bold text-danger">Thử lại</Text>
            </Pressable>
          </View>
        )}
        {r.preview && r.trip && (
          <>
            <BookingJourneyMap trip={r.trip} preview={r.preview} />
            <BookingJourneyTimeline preview={r.preview} stops={r.trip.stops} />
          </>
        )}
        {r.trip?.recurringTemplateId && (
          <Pressable
            accessibilityRole="button"
            className="min-h-11 mb-3 justify-center"
            onPress={() =>
              r.router.push({
                pathname: '/recurring-schedule',
                params: { templateId: r.trip!.recurringTemplateId! },
              })
            }
          >
            <Text className="font-bold text-primary">Xem lịch định kỳ của tài xế</Text>
          </Pressable>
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
          <View className="p-4 bg-danger-soft rounded-2xl mb-4 border border-danger/40">
            <Text className="text-danger">Chưa tải được giá mới nhất</Text>
            <Pressable
              onPress={() => void r.refetch().catch(() => undefined)}
              className="min-h-11 justify-center"
            >
              <Text className="font-bold text-danger">Thử lại</Text>
            </Pressable>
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
        <Pressable
          disabled={r.submitting || (!r.unknownOutcome && (!r.preview || !r.trip || !!r.tripError))}
          onPress={() => void r.submit()}
          className={`min-h-12 rounded-2xl items-center justify-center ${r.preview && r.trip && !r.tripError && !r.submitting ? 'bg-brand-700' : 'bg-gray-300'}`}
          accessibilityRole="button"
          accessibilityLabel="Gửi yêu cầu đặt chỗ"
        >
          <Text className="text-on-primary font-bold">
            {r.submitting
              ? 'Đang gửi yêu cầu...'
              : r.unknownOutcome
                ? 'Kiểm tra lại'
                : `Đặt ${r.seats} chỗ`}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

