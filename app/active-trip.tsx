import { ChevronLeft } from 'lucide-react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import { clearBoardingCodes } from '@/lib/boarding-code-cache';
import { PassengerBoardingCode } from '@/components/active-trip/passenger-boarding-code';
import { PassengerJourneyExit } from '@/components/active-trip/passenger-journey-exit';
import React, { useEffect, useMemo, useRef } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LoadingState } from '@/components/ui/states';
import { MapSheetLayout } from '@/components/map/map-sheet-layout';
import { ActiveTripMap } from '@/components/active-trip/active-trip-map';
import { ActiveTripSheet } from '@/components/active-trip/active-trip-sheet';
import { SosButton } from '@/components/sos/sos-button';
import { useTripCompletion } from '@/hooks/use-trip-completion';
import { useActiveTrip } from '@/hooks/use-active-trip';
import { useAuth } from '@/context/auth.context';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function Content({ tripId, bookingId }: { tripId: string; bookingId?: string }) {
  const r = useActiveTrip(tripId, bookingId);
  const completion = useTripCompletion(tripId);
  const router = useRouter();
  const sheet = useRef<BottomSheet>(null);
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const driverRatios = useMemo(
    () => [
      Math.min(
        0.6,
        Math.max(
          0.34,
          (300 * window.fontScale + insets.bottom) / Math.max(1, window.height - insets.top - 44),
        ),
      ),
      0.65,
      0.9,
    ],
    [window.height, window.fontScale, insets.top, insets.bottom],
  );
  const { user } = useAuth();
  const boarded = r.view?.boardedAt;
  useEffect(() => {
    if (user?.id && bookingId && boarded) void clearBoardingCodes(user.id, bookingId);
  }, [user?.id, bookingId, boarded]);
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <View className="bg-surface px-4 flex-row items-center justify-between border-b border-border">
        <Pressable
          accessibilityLabel="Quay lại"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-xl bg-brand-50 self-start"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
        >
          <Text className="text-brand-700">Quay lại</Text>
        </Pressable>
        <Text className="font-bold text-ink">Chuyến đang diễn ra</Text>
        {r.view?.status === 'IN_PROGRESS' && <SosButton />}
      </View>
      {completion.error && (
        <View className="px-5 py-3 bg-danger-soft border-b border-danger/40">
          <Text accessibilityRole="alert" className="text-danger">
            {completion.error}
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={completion.pending}
            onPress={() => void completion.complete().catch(() => {})}
            className="min-h-11 justify-center"
          >
            <Text className="text-danger font-bold">Kiểm tra kết thúc chuyến</Text>
          </Pressable>
        </View>
      )}
      {!r.view ? (
        <View className="flex-1 items-center justify-center px-5 bg-canvas">
          {r.loading || completion.pending ? (
            <LoadingState />
          ) : (
            <>
              <Text className="text-ink">
                {r.recoverableError
                  ? 'Kết nối bị gián đoạn. Bản đồ và ETA sẽ cập nhật lại khi đồng bộ thành công.'
                  : 'Không tải được chuyến hoặc bạn không còn quyền theo dõi.'}
              </Text>
              {r.offlineBoardingBookingId && (
                <PassengerBoardingCode bookingId={r.offlineBoardingBookingId} />
              )}
              {bookingId && <PassengerJourneyExit bookingId={bookingId} />}
              <Pressable
                accessibilityRole="button"
                className="min-h-11 justify-center"
                onPress={() => void r.refresh().catch(() => {})}
              >
                <Text className="text-primary font-semibold">Thử lại</Text>
              </Pressable>
            </>
          )}
        </View>
      ) : (
        <>
          {r.locationError && (
            <Text className="bg-warning-soft text-warning-text px-4 py-2">{r.locationError}</Text>
          )}
          {r.error && (
            <Text className="bg-warning-soft text-warning-text px-4 py-2">
              Chưa đồng bộ được trạng thái mới. Vui lòng kiểm tra kết nối.
            </Text>
          )}
          <MapSheetLayout
            nativePanel={r.view.role === 'DRIVER'}
            initialIndex={0}
            sheetRef={sheet}
            ratios={r.view.role === 'DRIVER' ? driverRatios : undefined}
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
            <ActiveTripSheet
              nativeScroll={r.view.role === 'DRIVER'}
              view={r.view}
              now={r.now}
              onRefresh={r.refresh}
              onComplete={completion.complete}
              onOpenRequests={() => sheet.current?.snapToIndex(2)}
            />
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
