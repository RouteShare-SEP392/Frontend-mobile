import { useState } from 'react';
import { FlatList, Image, Pressable, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/states';
import { RepeatPassengerAction } from '@/components/booking/repeat-passenger-action';
import { useRepeatPassengers, type RecentPassenger } from '@/hooks/use-repeat-passengers';

const day = (at: string) =>
  new Date(at).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
function PassengerIdentity({ item }: { item: RecentPassenger }) {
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
  const { page, loading, error, paging, pageError, loadMore, refresh } = useRepeatPassengers();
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
        onRefresh={() => void refresh()}
        ListEmptyComponent={
          loading ? (
            <LoadingState />
          ) : error ? (
            <Pressable onPress={() => void refresh()}>
              <Text className="text-primary font-semibold">Chưa tải được danh sách. Thử lại.</Text>
            </Pressable>
          ) : (
            <View className="p-4 bg-surface rounded-xl gap-2">
              <Text className="font-bold text-ink">Chưa có khách quen</Text>
              <Text className="text-muted">
                Khách đã trả sẽ xuất hiện ở đây để bạn thêm ưu đãi.
              </Text>
              <Pressable
                onPress={() => router.push('/trip-history')}
                className="min-h-11 justify-center"
              >
                <Text className="text-primary font-semibold">Xem lịch sử chuyến</Text>
              </Pressable>
            </View>
          )
        }
        ListFooterComponent={
          page?.nextCursor ? (
            <Button
              variant="ghost"
              loading={paging}
              disabled={paging}
              onPress={() => void loadMore()}
            >
              {pageError ? 'Thử lại' : 'Xem thêm'}
            </Button>
          ) : null
        }
        renderItem={({ item }) => {
          const maxPercent = page?.maxPercent ?? item.discountPercent;
          const effective = Math.min(item.discountPercent, maxPercent);
          return (
            <View className="p-4 bg-surface rounded-xl gap-3">
              <View className="flex-row items-center gap-3">
                <PassengerIdentity item={item} />
                <View className="items-end">
                  <Text className="text-brand-700 font-semibold">
                    {item.active ? `−${effective}%` : 'Đã tắt'}
                  </Text>
                  {item.active && item.discountPercent !== effective && (
                    <Text className="text-xs text-muted">Mức đã đặt {item.discountPercent}%</Text>
                  )}
                </View>
              </View>
              <RepeatPassengerAction
                bookingId={item.bookingId}
                initialPreference={{ maxPercent, preference: item }}
                onChange={() => void refresh()}
              />
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}
