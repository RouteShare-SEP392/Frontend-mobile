import { useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { ScreenHeader } from '@/components/ui/screen-header';
import {
  RepeatPassengerAction,
  type RepeatPreference,
} from '@/components/booking/repeat-passenger-action';

const query = gql`
  query RepeatPassengers($after: ID) {
    repeatPassengers(after: $after) {
      maxPercent
      nextCursor
      items {
        passengerId
        discountPercent
        active
        name
        avatarUrl
        bookingId
        latestRideAt
        pickupTime
        pickupLabel
        dropoffLabel
      }
    }
  }
`;
type Row = RepeatPreference & {
  name: string;
  bookingId: string;
  latestRideAt: string;
  pickupTime: string;
  pickupLabel: string;
  dropoffLabel: string;
  avatarUrl?: string | null;
};
type Result = { repeatPassengers: { maxPercent: number; nextCursor: string | null; items: Row[] } };
const day = (at: string) =>
  new Date(at).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
const clock = (at: string) =>
  new Date(at).toLocaleTimeString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
  });

export default function RepeatPassengers() {
  const router = useRouter();
  const [expanded, setExpanded] = useState<string>();
  const [paging, setPaging] = useState(false);
  const [pageError, setPageError] = useState(false);
  const { data, loading, error, fetchMore, refetch } = useQuery<Result>(query, {
    fetchPolicy: 'network-only',
  });
  const page = data?.repeatPassengers;
  async function more() {
    if (paging || !page?.nextCursor) return;
    setPaging(true);
    setPageError(false);
    try {
      await fetchMore({
        variables: { after: page.nextCursor },
        updateQuery: (previous, { fetchMoreResult }) =>
          fetchMoreResult
            ? {
                repeatPassengers: {
                  ...fetchMoreResult.repeatPassengers,
                  items: [
                    ...previous.repeatPassengers.items,
                    ...fetchMoreResult.repeatPassengers.items,
                  ],
                },
              }
            : previous,
      });
    } catch {
      setPageError(true);
    } finally {
      setPaging(false);
    }
  }
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader title="Khách quen" />
      <FlatList
        data={page?.items ?? []}
        keyExtractor={(row) => row.passengerId}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshing={loading}
        onRefresh={() => void refetch().catch(() => undefined)}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator />
          ) : error ? (
            <Pressable onPress={() => void refetch().catch(() => undefined)}>
              <Text className="text-brand-700">Chưa tải được danh sách. Thử lại.</Text>
            </Pressable>
          ) : (
            <View className="p-4 bg-white rounded-xl gap-2">
              <Text className="font-bold text-ink">Chưa có khách quen</Text>
              <Text className="text-muted">
                Sau khi trả khách, bạn có thể thêm khách quen từ chi tiết đặt chỗ.
              </Text>
              <Pressable
                onPress={() => router.push('/trip-history')}
                className="min-h-11 justify-center"
              >
                <Text className="text-brand-700 font-semibold">Xem lịch sử chuyến</Text>
              </Pressable>
            </View>
          )
        }
        ListFooterComponent={
          page?.nextCursor ? (
            <Pressable
              disabled={paging}
              onPress={() => void more()}
              className="min-h-11 justify-center"
            >
              <Text className="text-brand-700">
                {paging ? 'Đang tải…' : pageError ? 'Thử lại' : 'Xem thêm'}
              </Text>
            </Pressable>
          ) : null
        }
        renderItem={({ item }) => {
          const open = expanded === item.passengerId;
          const effective = Math.min(
            item.discountPercent,
            page?.maxPercent ?? item.discountPercent,
          );
          return (
            <View className="p-4 bg-white rounded-xl">
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() => setExpanded(open ? undefined : item.passengerId)}
                className="min-h-11 flex-row items-center justify-between gap-2"
              >
                {!!item.avatarUrl && (
                  <Image
                    source={{ uri: item.avatarUrl }}
                    className="w-9 h-9 rounded-full bg-gray-100"
                  />
                )}
                <View className="flex-1">
                  <Text className="font-bold text-ink">{item.name}</Text>
                  <Text className="text-muted">Đi cùng gần nhất · {day(item.latestRideAt)}</Text>
                  {item.active && item.discountPercent !== effective && (
                    <Text className="text-muted">Mức đã đặt {item.discountPercent}%</Text>
                  )}
                </View>
                <Text className="text-brand-700 font-semibold">
                  {item.active ? `−${effective}%` : 'Đã tắt'}
                </Text>
              </Pressable>
              {open && (
                <View className="mt-2">
                  <Text className="text-muted">Giờ đón · {clock(item.pickupTime)}</Text>
                  <Text className="text-ink">
                    {item.pickupLabel} → {item.dropoffLabel}
                  </Text>
                  <RepeatPassengerAction
                    bookingId={item.bookingId}
                    onChange={() => void refetch().catch(() => undefined)}
                  />
                </View>
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}
