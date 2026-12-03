import React, { useMemo, useRef, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { ArrowRight } from 'lucide-react-native';
import { StartTripButton } from '@/components/active-trip/start-trip-button';
import { RouteMap } from '@/components/map/route-map';
import { DriverTripHistoryDetail } from '@/components/trip-detail/driver-trip-history-detail';
import { DriverTripPanel } from '@/components/trip-detail/driver-trip-panel';
import { PassengerMarkerBanner } from '@/components/trip-detail/passenger-marker-banner';
import { PublishedTripDriverCard } from '@/components/trip-detail/published-trip-driver-card';
import { PublishedTripHeader } from '@/components/trip-detail/published-trip-header';
import { TripItinerary } from '@/components/trip-detail/trip-itinerary';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/primitives';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { TRIP_STATUS_LABELS, usePublishedTripDetail } from '@/hooks/use-published-trip-detail';
import { colors } from '@/theme/colors';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SHEET_DEFAULT_RATIO = 0.52;

export default function TripDetailScreen() {
  const router = useRouter();
  const { id, bookingId } = useLocalSearchParams<{ id?: string; bookingId?: string }>();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['16%', '52%', '90%'], []);
  const [sheetIndex, setSheetIndex] = useState(1);

  const {
    trip,
    loading,
    error,
    refetch,
    isDriver,
    isDriverHistory,
    driverRating,
    route,
    waypointMarkers,
    sortedStops,
    mapOrigin,
    mapDestination,
    selectedMarker,
    setSelectedMarkerId,
    missingPassengerPoints,
    passengerSummaryError,
    refetchPassengerSummary,
    shareTrip,
  } = usePublishedTripDetail(id);

  const fitPadding = useMemo(
    () => ({
      top: insets.top + 80,
      bottom: SCREEN_HEIGHT * SHEET_DEFAULT_RATIO + 24,
    }),
    [insets.top],
  );

  if (loading && !trip) {
    return (
      <SafeAreaView className="flex-1 bg-surface items-center justify-center">
        <LoadingState message="Đang tải thông tin chuyến đi..." />
      </SafeAreaView>
    );
  }

  if (error && !trip) {
    return (
      <SafeAreaView className="flex-1 bg-surface items-center justify-center">
        <ErrorState
          title="Không tìm thấy chuyến đi"
          message="Chuyến đi có thể đã bị huỷ hoặc không thể kết nối máy chủ. Vui lòng thử lại."
          retryLabel="Quay lại"
          onRetry={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  if (trip && isDriverHistory) {
    return (
      <DriverTripHistoryDetail
        trip={trip}
        focusedBookingId={bookingId}
        onReview={() => router.push({ pathname: '/trip-reviews', params: { tripId: trip.id } })}
      />
    );
  }

  return (
    <View className="flex-1 bg-canvas">
      <RouteMap
        locationEnabled={!!trip && !['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(trip.status)}
        height={SCREEN_HEIGHT}
        // Below the floating header, not under the status bar.
        controlsTopInset={insets.top + 80}
        origin={mapOrigin ?? undefined}
        route={route}
        waypointMarkers={waypointMarkers}
        onMarkerPress={(marker) => {
          if (marker.id?.startsWith('passenger:')) setSelectedMarkerId(marker.id);
        }}
        destination={mapDestination ?? undefined}
        showDetailTags={false}
        interactive
        fitPadding={fitPadding}
        allowFullscreen={false}
      />

      <PublishedTripHeader
        tripId={trip?.id}
        departureTime={trip?.departureTime}
        isDriver={isDriver}
        onBack={() => router.back()}
        onShare={trip ? shareTrip : undefined}
      />

      {isDriver && sheetIndex !== 2 ? (
        <PassengerMarkerBanner
          topOffset={insets.top + 88}
          selectedMarker={selectedMarker}
          onDismissMarker={() => setSelectedMarkerId(undefined)}
          hasError={!!passengerSummaryError}
          onRetry={() => void refetchPassengerSummary()}
          missingPoints={missingPassengerPoints}
        />
      ) : null}

      <BottomSheet
        ref={sheetRef}
        index={1}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        enablePanDownToClose={false}
        onChange={setSheetIndex}
        handleIndicatorStyle={styles.sheetHandle}
        backgroundStyle={styles.sheetBackground}
      >
        {sheetIndex === 0 ? (
          <Pressable
            onPress={() => sheetRef.current?.snapToIndex(1)}
            className="px-5 py-1 flex-row items-center justify-between"
          >
            <View className="flex-row items-center flex-1 mr-3">
              <View className="w-9 h-9 rounded-full bg-primary-soft items-center justify-center mr-2.5">
                <Text className="text-primary font-bold text-sm">
                  {trip?.driver?.fullName ? trip.driver.fullName.charAt(0).toUpperCase() : 'TX'}
                </Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-center">
                  <Text className="text-xs font-bold text-ink" numberOfLines={1}>
                    {trip?.driver?.fullName || 'Tài xế'}
                  </Text>
                  <Text className="text-[11px] text-muted ml-1.5">
                    · {trip?.vehicle?.plateNumber || 'Chưa có biển số'}
                  </Text>
                </View>
                <Text className="text-[11px] text-primary font-medium mt-0.5" numberOfLines={1}>
                  {mapOrigin?.label ?? 'Chưa có điểm xuất phát'} →{' '}
                  {mapDestination?.label ?? 'Chưa có điểm đến'}
                </Text>
              </View>
            </View>
            <View className="bg-primary px-3 py-1.5 rounded-xl">
              <Text className="text-xs font-bold text-on-primary">Chi tiết ▲</Text>
            </View>
          </Pressable>
        ) : null}

        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + insets.bottom }]}
        >
          <View className="flex-row items-center justify-between pb-2.5 px-1">
            <Text className="text-xs font-bold text-muted uppercase tracking-wider">
              {isDriver ? 'Thông tin chuyến đi' : 'Thông tin chi tiết'}
            </Text>
            {sheetIndex === 1 ? (
              <Pressable onPress={() => sheetRef.current?.snapToIndex(2)} hitSlop={8}>
                <Text className="text-xs font-bold text-primary">Mở rộng ▲</Text>
              </Pressable>
            ) : null}
            {sheetIndex === 2 ? (
              <Pressable onPress={() => sheetRef.current?.snapToIndex(0)} hitSlop={8}>
                <Text className="text-xs font-bold text-primary">Thu gọn ▼</Text>
              </Pressable>
            ) : null}
          </View>

          {isDriver && trip ? (
            <>
              <StartTripButton
                tripId={trip.id}
                status={trip.status}
                departureTime={trip.departureTime}
                onRefresh={refetch}
              />
              <DriverTripPanel trip={trip} statusLabel={TRIP_STATUS_LABELS[trip.status]} />
              {trip.status === 'COMPLETED' ? (
                <Button
                  variant="secondary"
                  fullWidth
                  className="mb-3"
                  onPress={() =>
                    router.push({ pathname: '/trip-reviews', params: { tripId: trip.id } })
                  }
                >
                  Đánh giá khách
                </Button>
              ) : null}
            </>
          ) : (
            <>
              <PublishedTripDriverCard trip={trip} driverRating={driverRating} />
              <TripItinerary stops={sortedStops} />
            </>
          )}

          <Card className="mb-6">
            {isDriver ? (
              <Button
                variant="secondary"
                fullWidth
                accessibilityLabel="Về danh sách chuyến"
                onPress={() => router.push('/(tabs)/my-trips')}
              >
                Về danh sách chuyến
              </Button>
            ) : (
              <Button
                rightIcon={ArrowRight}
                size="lg"
                fullWidth
                accessibilityLabel="Chọn điểm và xem giá"
                disabled={!trip}
                onPress={() => {
                  if (trip)
                    router.push({ pathname: '/booking/segment', params: { tripId: trip.id } });
                }}
              >
                Chọn điểm và xem giá
              </Button>
            )}
          </Card>
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  sheetHandle: {
    backgroundColor: colors.borderStrong,
    width: 44,
    height: 4,
    borderRadius: 2,
  },
  sheetBackground: {
    backgroundColor: colors.canvas,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: colors.text,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
});
