import React from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { FareBreakdownContent } from '@/components/fare-breakdown/fare-breakdown-content';
import { useAuth } from '@/context/auth.context';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { resolveFareAccess } from '@/lib/fare-breakdown';
import { MOCK_FARE_BREAKDOWN } from '@/mocks/fare-breakdown-mock-data';
import type { BookingApi } from '@/types/booking-api';
import type { TripDetail } from '@/types/trip-detail';

export default function FareBreakdownScreen() {
  const params = useLocalSearchParams<{ tripId?: string; bookingId?: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const visible = useScreenVisible();
  const bookingQuery = useQuery<{ booking: BookingApi }>(BOOKING_QUERY, {
    variables: { id: params.bookingId },
    skip: !params.bookingId || !visible,
    fetchPolicy: 'cache-and-network',
  });
  const booking = bookingQuery.data?.booking;
  const tripId = params.tripId ?? booking?.tripId;
  const tripQuery = useQuery<{ tripDetail: TripDetail }>(TRIP_DETAIL_QUERY, {
    variables: { id: tripId },
    skip: !tripId || !visible,
    fetchPolicy: 'cache-and-network',
  });
  const access = resolveFareAccess(user?.id, tripQuery.data?.tripDetail, booking);
  const loading = bookingQuery.loading || tripQuery.loading;
  const failed = bookingQuery.error || tripQuery.error;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="bg-white px-4 py-3 border-b border-gray-100 flex-row items-center">
        <TouchableOpacity
          onPress={() => router.back()}
          className="min-w-11 min-h-11 justify-center"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Text className="text-brand-700 font-bold">Quay lại</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold text-ink ml-3">Chi tiết chi phí</Text>
      </View>
      {access ? (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 36 }}>
          <FareBreakdownContent access={access} breakdown={MOCK_FARE_BREAKDOWN} />
        </ScrollView>
      ) : loading ? (
        <View className="flex-1 justify-center">
          <ActivityIndicator />
        </View>
      ) : failed ? (
        <View className="m-4 p-4 bg-white rounded-2xl">
          <Text className="text-ink">Không tải được chi phí. Vui lòng thử lại.</Text>
          <TouchableOpacity
            onPress={() => {
              if (params.bookingId) void bookingQuery.refetch().catch(() => {});
              if (tripId) void tripQuery.refetch().catch(() => {});
            }}
            accessibilityRole="button"
            className="min-h-11 justify-center"
          >
            <Text className="text-brand-700 font-bold">Tải lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="m-4 p-4 bg-white rounded-2xl">
          <Text className="text-ink">Bạn không có quyền xem chi phí của chuyến này.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
