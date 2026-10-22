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
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { CANCEL_BOOKING_MUTATION } from '@/graphql/mutations/booking.mutations';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';
import { BookingDetailSummary } from '@/components/booking/booking-detail-summary';

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { data, loading, error, refetch } = useQuery<{ booking: BookingApi }>(BOOKING_QUERY, {
    variables: { id },
    skip: !id,
    fetchPolicy: 'cache-and-network',
  });
  const [cancel, { loading: cancelling }] = useMutation<{ cancelBooking: BookingApi }>(
    CANCEL_BOOKING_MUTATION,
  );
  const booking = data?.booking;
  const { data: tripData } = useQuery<{ tripDetail: TripDetail }>(TRIP_DETAIL_QUERY, {
    variables: { id: booking?.tripId },
    skip: !booking?.tripId,
    fetchPolicy: 'cache-and-network',
  });
  const [now, setNow] = useState(Date.now);

  useFocusEffect(
    useCallback(() => {
      if (id) void refetch().catch(() => {});
    }, [id, refetch]),
  );
  useEffect(() => {
    if (booking?.status !== 'PENDING') return;
    const timer = setInterval(() => {
      setNow(Date.now());
      void refetch().catch(() => {});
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
  }, [booking?.status, booking?.expiresAt, refetch]);

  const confirmCancel = () => {
    if (!booking || cancelling) return;
    Alert.alert('Hủy đặt chỗ?', 'Bạn có chắc muốn hủy yêu cầu này?', [
      { text: 'Giữ lại', style: 'cancel' },
      {
        text: 'Hủy đặt chỗ',
        style: 'destructive',
        onPress: async () => {
          try {
            await cancel({ variables: { id: booking.id } });
            await refetch();
          } catch {
            Alert.alert(
              'Chưa hủy được',
              'Trạng thái đã thay đổi hoặc kết nối gặp lỗi. Vui lòng thử lại.',
            );
            void refetch();
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-row items-center">
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.dismissTo('/(tabs)'))}
          className="min-w-11 min-h-11 justify-center"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Text className="text-brand-700 font-bold">Quay lại</Text>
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
      {booking && (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }}>
          <BookingDetailSummary
            booking={booking}
            stops={tripData?.tripDetail.stops ?? []}
            driverAvatarUrl={tripData?.tripDetail.driver?.avatarUrl}
            vehiclePhotoUrl={tripData?.tripDetail.vehicle?.photoUrl}
          />
          {(booking.status === 'CONFIRMED' ||
            (booking.status === 'PENDING' &&
              now < Date.parse(booking.expiresAt || booking.plannedPickupTime))) && (
            <TouchableOpacity
              onPress={confirmCancel}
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
