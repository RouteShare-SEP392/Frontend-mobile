import React, { useCallback } from 'react';
import { ActivityIndicator, Alert, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useApolloClient, useMutation, useQuery } from '@apollo/client/react';
import { BOOKING_QUERY } from '@/graphql/queries/booking.queries';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import {
  MARK_NOTIFICATION_READ_MUTATION,
  MY_NOTIFICATIONS_QUERY,
} from '@/graphql/queries/notification.queries';
import { appendPage } from '@/lib/booking-pagination';
import { FARE_UPDATED_NOTIFICATION_TITLE } from '@/lib/fare-breakdown';

interface InboxItem {
  id: string;
  bookingId: string | null;
  tripId: string | null;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}
interface InboxPage {
  items: InboxItem[];
  hasNextPage: boolean;
  endCursor: string | null;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const client = useApolloClient();
  const { data, loading, error, refetch, fetchMore } = useQuery<{ myNotifications: InboxPage }>(
    MY_NOTIFICATIONS_QUERY,
    { variables: { first: 20 }, fetchPolicy: 'cache-and-network' },
  );
  const [markRead] = useMutation(MARK_NOTIFICATION_READ_MUTATION);
  const page = data?.myNotifications;
  useFocusEffect(
    useCallback(() => {
      void refetch().catch(() => {});
    }, [refetch]),
  );

  const open = async (item: InboxItem) => {
    try {
      if (!item.readAt) await markRead({ variables: { id: item.id } });
      const fareUpdated = item.title === FARE_UPDATED_NOTIFICATION_TITLE;
      if (item.bookingId) {
        await client.query({
          query: BOOKING_QUERY,
          variables: { id: item.bookingId },
          fetchPolicy: 'network-only',
        });
        router.push(
          fareUpdated
            ? { pathname: '/fare-breakdown', params: { bookingId: item.bookingId } }
            : { pathname: '/booking/[id]', params: { id: item.bookingId } },
        );
      } else if (item.tripId) {
        await client.query({
          query: TRIP_DETAIL_QUERY,
          variables: { id: item.tripId },
          fetchPolicy: 'network-only',
        });
        router.push(
          fareUpdated
            ? { pathname: '/fare-breakdown', params: { tripId: item.tripId } }
            : { pathname: '/published-trip-detail', params: { id: item.tripId } },
        );
      }
      void refetch();
    } catch {
      void refetch();
      Alert.alert(
        'Không mở được thông báo',
        'Nội dung này không còn truy cập được từ tài khoản hiện tại.',
      );
    }
  };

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
        <Text className="text-lg font-bold text-ink ml-3">Thông báo</Text>
      </View>
      {error && (
        <TouchableOpacity onPress={() => void refetch()} className="p-4 min-h-11">
          <Text className="text-red-700">Không tải được thông báo. Chạm để thử lại.</Text>
        </TouchableOpacity>
      )}
      {loading && !page && <ActivityIndicator className="mt-6" />}
      <FlatList
        data={page?.items ?? []}
        keyExtractor={(item) => item.id}
        refreshing={loading && !!page}
        onRefresh={() => void refetch()}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        ListEmptyComponent={
          !loading ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-muted">Bạn chưa có thông báo nào.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => void open(item)}
            accessibilityRole="button"
            accessibilityLabel={`Mở thông báo ${item.title}`}
            className={`rounded-2xl p-4 mb-3 border ${item.readAt ? 'bg-white border-gray-100' : 'bg-brand-50 border-brand-200'}`}
          >
            <View className="flex-row justify-between items-start">
              <Text className="text-ink font-bold flex-1">{item.title}</Text>
              {!item.readAt && <View className="w-2 h-2 rounded-full bg-brand-700 mt-1" />}
            </View>
            <Text className="text-ink mt-1">{item.body}</Text>
            <Text className="text-muted text-xs mt-2">
              {new Date(item.createdAt).toLocaleString('vi-VN')}
            </Text>
          </TouchableOpacity>
        )}
        ListFooterComponent={
          page?.hasNextPage ? (
            <TouchableOpacity
              onPress={() =>
                void fetchMore({
                  variables: { after: page.endCursor },
                  updateQuery: (previous, { fetchMoreResult }) =>
                    fetchMoreResult
                      ? {
                          ...previous,
                          myNotifications: appendPage(
                            previous.myNotifications,
                            fetchMoreResult.myNotifications,
                          ),
                        }
                      : previous,
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Xem thêm thông báo"
              className="min-h-11 items-center justify-center"
            >
              <Text className="text-brand-700 font-bold">Xem thêm</Text>
            </TouchableOpacity>
          ) : null
        }
      />
    </SafeAreaView>
  );
}
