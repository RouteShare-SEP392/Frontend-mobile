import { useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Tag } from 'lucide-react-native';
import { colors } from '@/theme/colors';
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
      recent {
        passengerId
        bookingId
        name
        avatarUrl
        latestRideAt
        sharedRideCount
      }
      items {
        passengerId
        discountPercent
        active
        name
        avatarUrl
        bookingId
        latestRideAt
        sharedRideCount
      }
    }
  }
`;
type Recent = {
  passengerId: string;
  name: string;
  bookingId: string;
  latestRideAt: string;
  sharedRideCount: number;
  avatarUrl?: string | null;
};
type Row = Recent & RepeatPreference;
type Result = {
  repeatPassengers: {
    maxPercent: number;
    nextCursor: string | null;
    items: Row[];
    recent: Recent[];
  };
};
const day = (at: string) =>
  new Date(at).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
function PassengerIdentity({ item }: { item: Recent }) {
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  const initials = item.name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  return (
    <>
      {item.avatarUrl && item.avatarUrl !== failedAvatar ? (
        <Image
          source={{ uri: item.avatarUrl }}
          onError={() => setFailedAvatar(item.avatarUrl ?? null)}
          className="h-11 w-11 rounded-full bg-emerald-50"
        />
      ) : (
        <View className="h-11 w-11 items-center justify-center rounded-full bg-emerald-50">
          <Text className="font-bold text-emerald-800">{initials || '?'}</Text>
        </View>
      )}
      <View className="flex-1 gap-0.5">
        <Text className="font-bold text-ink">{item.name}</Text>
        <Text className="text-xs text-muted">{item.sharedRideCount} lần đi cùng</Text>
        <Text className="text-xs text-muted">Gần nhất: {day(item.latestRideAt)}</Text>
      </View>
    </>
  );
}

export default function RepeatPassengers() {
  const router = useRouter();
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
                  recent: previous.repeatPassengers.recent,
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
    <SafeAreaView className="flex-1 bg-canvas">
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-row items-center gap-2 px-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          className="h-11 w-11 items-center justify-center"
          onPress={() => router.back()}
        >
          <ArrowLeft size={22} color={colors.primary} />
        </Pressable>
        <Text className="text-xl font-bold text-ink">Khách quen</Text>
      </View>
      <FlatList
        data={page?.items ?? []}
        keyExtractor={(row) => row.passengerId}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        refreshing={loading}
        onRefresh={() => void refetch().catch(() => undefined)}
        ListHeaderComponent={
          page?.recent.length ? (
            <View className="gap-3">
              <Text className="text-lg font-bold text-ink">Khách vừa đi cùng</Text>
              <View className="rounded-2xl bg-white px-4">
                {page.recent.map((item, index) => (
                  <View
                    key={item.passengerId}
                    className={`flex-row items-center gap-3 py-3 ${index ? 'border-t border-gray-100' : ''}`}
                  >
                    <PassengerIdentity item={item} />
                    <RepeatPassengerAction
                      bookingId={item.bookingId}
                      initialPreference={{ maxPercent: page.maxPercent, preference: null }}
                      onChange={() => void refetch().catch(() => undefined)}
                    />
                  </View>
                ))}
              </View>
              {!!page.items.length && (
                <Text className="mt-2 text-lg font-bold text-ink">Đã lưu</Text>
              )}
            </View>
          ) : null
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator />
          ) : error ? (
            <Pressable onPress={() => void refetch().catch(() => undefined)}>
              <Text className="text-brand-700">Chưa tải được danh sách. Thử lại.</Text>
            </Pressable>
          ) : page?.recent.length ? null : (
            <View className="p-4 bg-white rounded-xl gap-2">
              <Text className="font-bold text-ink">Chưa có khách quen</Text>
              <Text className="text-muted">
                Khách đã trả sẽ xuất hiện ở đây để bạn thêm ưu đãi.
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
          const maxPercent = page?.maxPercent ?? item.discountPercent;
          const effective = Math.min(item.discountPercent, maxPercent);
          return (
            <View className="flex-row items-center gap-3 rounded-2xl bg-white px-4 py-3">
              <PassengerIdentity item={item} />
              <View className="items-end">
                <View
                  className={`flex-row items-center gap-1 rounded-full px-2.5 py-1 ${item.active ? 'bg-emerald-100' : 'bg-gray-100'}`}
                >
                  <Tag size={14} color={item.active ? '#047857' : '#4b5563'} />
                  <Text
                    className={`text-sm font-bold ${item.active ? 'text-emerald-800' : 'text-gray-600'}`}
                  >
                    {item.active ? `−${effective}%` : 'Đã tắt'}
                  </Text>
                </View>
                <RepeatPassengerAction
                  bookingId={item.bookingId}
                  initialPreference={{ maxPercent, preference: item }}
                  onChange={() => void refetch().catch(() => undefined)}
                />
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}
