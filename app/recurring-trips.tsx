import React, { useCallback } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useApolloClient } from '@apollo/client/react';
import { ChevronLeft, Repeat } from 'lucide-react-native';
import { MY_PUBLISHED_TRIPS_QUERY } from '@/graphql/queries/trip.queries';
import { busyRanges } from '@/hooks/use-publish-recurrence';
import { formatDays } from '@/lib/format-days';
import { recurringDayLabel } from '@/lib/recurring-trips';
import { useRecurringTripsStore, type RecurringSeries } from '@/stores/use-recurring-trips-store';
import type { PublishedTrip } from '@/types/published-trip';

export default function RecurringTripsScreen() {
  const router = useRouter();
  const { series, stopSeries, generateDue } = useRecurringTripsStore();
  const client = useApolloClient();

  // Simulates the daily generation; without the published trips no overlap check is possible.
  useFocusEffect(
    useCallback(() => {
      void client
        .query<{ myPublishedTrips: PublishedTrip[] }>({
          query: MY_PUBLISHED_TRIPS_QUERY,
          fetchPolicy: 'network-only',
        })
        .then(({ data }) => {
          if (data) generateDue(busyRanges(data.myPublishedTrips));
        })
        .catch(() => {});
    }, [client, generateDue]),
  );

  const confirmStop = (item: RecurringSeries) => {
    Alert.alert(
      'Dừng chuỗi chuyến',
      'Các chuyến đã tạo vẫn giữ nguyên. Sẽ không tạo thêm chuyến.',
      [
        { text: 'Huỷ', style: 'cancel' },
        { text: 'Dừng chuỗi', style: 'destructive', onPress: () => stopSeries(item.id) },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-11 h-11 rounded-full bg-canvas items-center justify-center mr-2"
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <ChevronLeft size={22} color="#1A1F1C" />
        </TouchableOpacity>
        <Text accessibilityRole="header" className="text-lg font-bold text-ink flex-1">
          Chuỗi chuyến lặp lại
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text className="text-sm text-amber-900 bg-amber-50 rounded-xl p-3 mb-4">
          Bản mô phỏng: các chuyến trong chuỗi chưa được đăng thật, hành khách chưa thấy được.
        </Text>
        {series.length === 0 && (
          <View className="items-center py-12">
            <Repeat size={40} color="#d1d5db" />
            <Text className="text-sm text-muted mt-3 text-center">
              Chưa có chuỗi chuyến nào. Bật Lặp lại hàng tuần ở bước cuối khi đăng chuyến.
            </Text>
          </View>
        )}
        {series.map((item) => (
          <View key={item.id} className="bg-white rounded-2xl p-4 border border-gray-100 mb-3">
            <Text className="text-sm font-bold text-ink">
              {item.originLabel.split(',')[0]} → {item.destinationLabel.split(',')[0]}
            </Text>
            <Text className="text-xs text-muted mt-1">
              {formatDays(item.days)} · {item.time} ·{' '}
              {item.status === 'ACTIVE' ? 'Đang chạy' : 'Đã dừng'}
            </Text>
            <View className="mt-3">
              {[...item.trips]
                .sort((a, b) => a.dayKey.localeCompare(b.dayKey))
                .map((trip) => (
                  <Text key={trip.dayKey} className="text-sm text-ink py-0.5">
                    {recurringDayLabel(trip.dayKey)}
                  </Text>
                ))}
            </View>
            {item.status === 'ACTIVE' && (
              <TouchableOpacity
                onPress={() => confirmStop(item)}
                accessibilityRole="button"
                accessibilityLabel="Dừng chuỗi chuyến"
                className="min-h-11 justify-center mt-2"
              >
                <Text className="text-red-700 font-bold">Dừng chuỗi</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
