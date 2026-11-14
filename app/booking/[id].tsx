import { ChevronLeft } from 'lucide-react-native';
import { useTripSearchStore } from '@/stores/use-search-store';
import { BookingCancelModal } from '@/components/booking/booking-cancel-modal';
import { BookingReviewAction } from '@/components/reviews/booking-review-action';
import { clearBoardingCodes } from '@/lib/boarding-code-cache';
import { useAuth } from '@/context/auth.context';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { CANCEL_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { BookingDetailSummary } from '@/components/booking/booking-detail-summary';
import { BookingHistorySummary } from '@/components/booking/booking-history-summary';
import { BookingPaymentPanel } from '@/components/booking/booking-payment-panel';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useScreenVisible } from '@/hooks/use-screen-visible';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const focused = useIsFocused();
  const visible = useScreenVisible();
  const [showCancel, setShowCancel] = useState(false);
  const { data, loading, error, refetch } = useQuery<{ booking: BookingApi }>(BOOKING_QUERY, {
    variables: { id },
    skip: !id || !visible,
    fetchPolicy: 'cache-and-network',
  });
  const [cancel, { loading: cancelling }] = useMutation<{ cancelBooking: BookingApi }>(
    CANCEL_BOOKING_MUTATION,
  );
  const booking = data?.booking;
  const historical =
    !!booking &&
    (!!booking.alightedAt ||
      ['COMPLETED', 'CANCELLED', 'EXPIRED', 'REJECTED'].includes(booking.status));
  const { data: tripData } = useQuery<{ tripDetail: TripDetail }>(TRIP_DETAIL_QUERY, {
    variables: { id: booking?.tripId },
    skip: !booking?.tripId || !visible,
    fetchPolicy: 'cache-and-network',
  });
  const [now, setNow] = useState(Date.now);

  useFocusEffect(
    useCallback(() => {
      if (id && visible) void refetch().catch(() => {});
    }, [id, refetch, visible]),
  );
  useEffect(() => {
    if (
      !focused ||
      !booking ||
      !['PENDING', 'CONFIRMED'].includes(booking.status) ||
      booking.alightedAt
    )
      return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (AppState.currentState === 'active') void refetch().catch(() => {});
    }, 15000);
    const deadlineMs = booking.expiresAt ? Date.parse(booking.expiresAt) - Date.now() : -1;
    const deadlineTimer =
      deadlineMs > 0
        ? setTimeout(() => {
            setNow(Date.now());
            void refetch().catch(() => {});
          }, deadlineMs + 1000)
        : null;
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refetch().catch(() => {});
    });
    return () => {
      clearInterval(timer);
      if (deadlineTimer) clearTimeout(deadlineTimer);
      appState.remove();
    };
  }, [booking, focused, refetch]);

  useEffect(() => {
    if (
      user &&
      booking &&
      (booking.boardedAt ||
        ['CANCELLED', 'EXPIRED', 'REJECTED', 'COMPLETED'].includes(booking.status))
    )
      void clearBoardingCodes(user.id, booking.id);
  }, [user, booking]);
  const confirmCancel = async (explanation: string) => {
    if (!booking || cancelling) return;
    try {
      await cancel({ variables: { id: booking.id, explanation: explanation.trim() || undefined } });
      setShowCancel(false);
      await refetch();
    } catch {
      Alert.alert(
        'Chưa hủy được',
        'Trạng thái đã thay đổi hoặc kết nối gặp lỗi. Vui lòng thử lại.',
      );
      void refetch().catch(() => {});
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-row items-center">
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.dismissTo('/(tabs)'))}
          className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50 self-start"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={24} color="#16634b" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-ink ml-3 flex-1">Chi tiết đặt chỗ</Text>
        <TouchableOpacity
          onPress={() => router.dismissTo('/(tabs)')}
          accessibilityRole="button"
          accessibilityLabel="Về trang chủ"
          className="min-h-11 justify-center pl-3"
        >
          <Text className="text-brand-700 font-semibold">Trang chủ</Text>
        </TouchableOpacity>
      </View>
      {loading && !booking ? (
        <View className="flex-1 justify-center">
          <ActivityIndicator />
        </View>
      ) : null}
      {error || (!loading && !booking) ? (
        <View className="m-4 p-4 bg-white rounded-2xl">
          <Text className="text-ink">
            Không xem được đặt chỗ này. Vui lòng kiểm tra tài khoản hoặc thử lại.
          </Text>
          <TouchableOpacity onPress={() => void refetch()} className="min-h-11 justify-center">
            <Text className="text-brand-700 font-bold">Tải lại</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      {showCancel && booking && !booking.boardedAt && (
        <BookingCancelModal
          busy={cancelling}
          onClose={() => setShowCancel(false)}
          onConfirm={confirmCancel}
        />
      )}
      {booking && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }}>
          {booking.replacementTripId && (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                if (
                  booking.pickupLatitude != null &&
                  booking.pickupLongitude != null &&
                  booking.dropoffLatitude != null &&
                  booking.dropoffLongitude != null
                ) {
                  const search = useTripSearchStore.getState();
                  search.setOrigin({
                    label: booking.pickupLabel,
                    latitude: booking.pickupLatitude,
                    longitude: booking.pickupLongitude,
                  });
                  search.setDestination({
                    label: booking.dropoffLabel,
                    latitude: booking.dropoffLatitude,
                    longitude: booking.dropoffLongitude,
                  });
                  search.setSeatsNeeded(booking.seatsBooked);
                }
                router.push({
                  pathname: '/published-trip-detail',
                  params: { id: booking.replacementTripId! },
                });
              }}
              className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4"
            >
              <Text className="font-bold text-amber-900">Tài xế đã cập nhật chuyến đi</Text>
              <Text className="text-amber-800 mt-1">
                Xem chuyến thay thế và chọn chặng để đặt lại →
              </Text>
            </TouchableOpacity>
          )}
          {historical ? (
            <BookingHistorySummary booking={booking} trip={tripData?.tripDetail} />
          ) : (
            <BookingDetailSummary
              booking={booking}
              stops={tripData?.tripDetail.stops ?? []}
              driverAvatarUrl={tripData?.tripDetail.driver?.avatarUrl}
              vehiclePhotoUrl={tripData?.tripDetail.vehicle?.photoUrl}
            />
          )}
          {booking.fareStatus === 'FINALIZED' &&
            booking.supportsDropoffSettlement &&
            (!historical || tripData?.tripDetail.driver?.id === user?.id) && (
              <BookingPaymentPanel
                booking={booking}
                isOwnerDriver={!!user?.id && tripData?.tripDetail.driver?.id === user.id}
              />
            )}
          {booking.alightedAt && booking.status !== 'CANCELLED' && (
            <BookingReviewAction
              key={`${user?.id}:${booking.id}`}
              bookingId={booking.id}
              autoInvite={!booking.supportsDropoffSettlement}
            />
          )}
          {!booking.boardedAt &&
            (booking.status === 'CONFIRMED' ||
              (booking.status === 'PENDING' &&
                now < Date.parse(booking.expiresAt || booking.plannedPickupTime))) && (
              <TouchableOpacity
                onPress={() => setShowCancel(true)}
                disabled={cancelling}
                accessibilityRole="button"
                accessibilityLabel="Hủy đặt chỗ"
                className="min-h-12 rounded-2xl border border-red-200 items-center justify-center bg-white"
              >
                <Text className="text-red-700 font-bold">
                  {cancelling ? 'Đang hủy...' : 'Hủy đặt chỗ'}
                </Text>
              </TouchableOpacity>
            )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
