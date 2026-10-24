import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapSheetLayout } from '@/components/map/map-sheet-layout';
import { ActiveTripMap } from '@/components/active-trip/active-trip-map';
import { ActiveTripSheet } from '@/components/active-trip/active-trip-sheet';
import { useActiveTrip } from '@/hooks/use-active-trip';
import { useAuth } from '@/context/auth.context';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function Content({ tripId, bookingId }: { tripId: string; bookingId?: string }) {
  const r = useActiveTrip(tripId, bookingId);
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <View className="bg-white px-4 flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
        >
          <Text className="text-brand-700">Quay lại</Text>
        </Pressable>
        <Text className="font-bold">Chuyến đang diễn ra</Text>
      </View>
      {!r.view ? (
        <View className="flex-1 items-center justify-center px-5">
          {r.loading ? (
            <ActivityIndicator />
          ) : (
            <>
              <Text>Không tải được chuyến hoặc bạn không còn quyền theo dõi.</Text>
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center"
                onPress={() => void r.refresh().catch(() => {})}
              >
                <Text className="text-brand-700">Thử lại</Text>
              </Pressable>
            </>
          )}
        </View>
      ) : (
        <>
          {r.locationError && (
            <Text className="bg-amber-50 text-amber-900 px-4 py-2">{r.locationError}</Text>
          )}
          {r.error && (
            <Text className="bg-amber-50 text-amber-900 px-4 py-2">
              Chưa đồng bộ được trạng thái mới. Vui lòng kiểm tra kết nối.
            </Text>
          )}
          <MapSheetLayout
            initialIndex={0}
            topInset={20}
            renderMap={(frame) => (
              <ActiveTripMap
                view={r.view!}
                localPosition={r.localPosition}
                now={r.now}
                padding={frame.padding}
              />
            )}
          >
            <ActiveTripSheet view={r.view} now={r.now} onRefresh={r.refresh} />
          </MapSheetLayout>
        </>
      )}
    </SafeAreaView>
  );
}
export default function ActiveTripScreen() {
  const { tripId, bookingId } = useLocalSearchParams<{ tripId?: string; bookingId?: string }>();
  const { user } = useAuth();
  if (!tripId || !UUID.test(tripId) || (bookingId && !UUID.test(bookingId)))
    return <Text>Thông tin chuyến không hợp lệ.</Text>;
  return (
    <Content
      key={`${user?.id}:${tripId}:${bookingId ?? ''}`}
      tripId={tripId}
      bookingId={bookingId}
    />
  );
}
