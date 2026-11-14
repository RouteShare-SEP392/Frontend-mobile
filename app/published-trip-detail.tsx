import { StartTripButton } from '@/components/active-trip/start-trip-button';
import { TripItinerary } from '@/components/trip-detail/trip-itinerary';
import { displayRating, ratingUnavailableLabel } from '@/lib/review-rules';
import { storedTripMap } from '@/lib/stored-trip-itinerary';
import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Share,
  Dimensions,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { ChevronLeft, ArrowRight } from 'lucide-react-native';
import { Star, Phone, Car, ShieldCheck, Share2, CircleAlert } from '@/components/ui/solid-icons';
import { RouteMap } from '@/components/map/route-map';
import { useAuth } from '@/context/auth.context';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { useTripSearchStore } from '@/stores/use-search-store';
import { DriverTripPanel } from '@/components/trip-detail/driver-trip-panel';

import { DRIVER_TRIP_SUMMARY_QUERY } from '@/graphql/queries/booking.queries';
import type { DriverTripSummary } from '@/types/driver-trip-summary';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { driverPassengerMarkers } from '@/lib/driver-passenger-markers';
import { colors } from '@/theme/colors';
import { Icon } from '@/components/ui/icon';
import { Button } from '@/components/ui/button';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SHEET_DEFAULT_RATIO = 0.52;
const TRIP_STATUS_LABELS = {
  DRAFT: 'Bản nháp',
  PUBLISHED: 'Đã đăng',
  IN_PROGRESS: 'Đang di chuyển',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Hết hạn',
};

interface TripStopDetail {
  id: string;
  sequenceOrder: number;
  stopName: string;
  stopAddress: string;
  stopType: string;
  latitude: number;
  longitude: number;
  plannedArrivalTime?: string;
  plannedDepartureTime?: string;
}

interface TripDetailData {
  tripDetail: {
    id: string;
    driverId: string;
    routePolyline?: string | null;
    departureTime: string;
    estimatedArrivalTime: string;
    totalSeatsOffered: number;
    availableSeats: number;
    luggageAllowed: string;
    isInstantBooking: boolean;
    totalDistanceKm: number;
    totalDurationMinutes: number;
    status: keyof typeof TRIP_STATUS_LABELS;
    driverNotes?: string;
    driver?: {
      id: string;
      fullName: string;
      avatarUrl?: string;
      ratingAsDriver?: number;
      reviewCountAsDriver?: number;
      totalRidesAsDriver?: number;
      phone?: string;
    };
    vehicle?: {
      id: string;
      make: string;
      model: string;
      plateNumber: string;
      color?: string;
      photoUrl?: string;
    };
    stops: TripStopDetail[];
    pricing?: {
      id: string;
      baseCostPerKm: number;
      totalEstimatedFare: number;
    };
  };
}

export default function TripDetailScreen() {
  const visible = useScreenVisible();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const searchStore = useTripSearchStore();
  const insets = useSafeAreaInsets();

  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['16%', '52%', '90%'], []);
  const [sheetIndex, setSheetIndex] = useState(1);

  const { data, loading, error, refetch } = useQuery<TripDetailData>(TRIP_DETAIL_QUERY, {
    variables: { id },
    skip: !id || !visible,
    fetchPolicy: 'cache-and-network',
  });

  const trip = data?.tripDetail;
  const driverRating = displayRating(
    trip?.driver?.ratingAsDriver,
    trip?.driver?.reviewCountAsDriver,
  );
  const map = useMemo(() => (trip ? storedTripMap(trip) : undefined), [trip]);
  const isDriver = !!(trip && user && trip.driverId === user.id);

  const [selectedMarkerId, setSelectedMarkerId] = useState<string>();
  const passengerSummary = useQuery<{ driverTripSummary: DriverTripSummary }>(
    DRIVER_TRIP_SUMMARY_QUERY,
    {
      variables: { tripId: id },
      skip: !id || !isDriver || !visible,
      fetchPolicy: 'cache-and-network',
    },
  );
  const passengerMap = useMemo(
    () =>
      driverPassengerMarkers(
        isDriver ? (passengerSummary.data?.driverTripSummary.mapBookings ?? []) : [],
      ),
    [isDriver, passengerSummary.data],
  );
  const waypointMarkers = useMemo(
    () => [...(map?.waypointMarkers ?? []), ...passengerMap.markers],
    [map, passengerMap],
  );
  const selectedMarker = passengerMap.markers.find((marker) => marker.id === selectedMarkerId);

  const stops = trip?.stops;
  const sortedStops = useMemo(() => {
    if (!stops) return [];
    return [...stops].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  }, [stops]);

  const originStop = sortedStops[0];
  const destStop = sortedStops[sortedStops.length - 1];

  const mapOrigin = useMemo(() => {
    if (originStop) {
      return {
        latitude: originStop.latitude,
        longitude: originStop.longitude,
        label: originStop.stopName || originStop.stopAddress,
      };
    }
    return searchStore.origin;
  }, [originStop, searchStore.origin]);

  const mapDestination = useMemo(() => {
    if (destStop) {
      return {
        latitude: destStop.latitude,
        longitude: destStop.longitude,
        label: destStop.stopName || destStop.stopAddress,
      };
    }
    return searchStore.destination;
  }, [destStop, searchStore.destination]);

  const fitPadding = useMemo(
    () => ({
      top: insets.top + 80,
      bottom: SCREEN_HEIGHT * SHEET_DEFAULT_RATIO + 24,
    }),
    [insets.top],
  );

  const handleShareTrip = async () => {
    if (!trip) return;
    try {
      await Share.share({
        message: `Ghép xe RouteShare: Tuyến ${mapOrigin?.label ?? 'Chưa có điểm xuất phát'} đi ${mapDestination?.label ?? 'Chưa có điểm đến'}. Khởi hành lúc ${new Date(trip.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}. Chọn điểm đón/trả để kiểm tra chỗ trống.`,
      });
    } catch {
      // Ignored
    }
  };

  const formatDateTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return `${d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} · ${d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })}`;
    } catch {
      return isoString;
    }
  };

  if (loading && !trip) {
    return (
      <SafeAreaView className="flex-1 bg-surface items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-xs text-muted mt-2">Đang tải thông tin chuyến đi...</Text>
      </SafeAreaView>
    );
  }

  if (error && !trip) {
    return (
      <SafeAreaView className="flex-1 bg-surface items-center justify-center px-6">
        <Icon icon={CircleAlert} size="xl" tone="danger" />
        <Text className="text-base font-bold text-ink mt-3">Không tìm thấy chuyến đi</Text>
        <Text className="text-xs text-muted text-center mt-1 mb-5">
          Chuyến đi có thể đã bị huỷ hoặc không thể kết nối máy chủ. Vui lòng thử lại.
        </Text>
        <Button onPress={() => router.back()}>Quay lại</Button>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-canvas">
      {/* ── Background Route Map ── */}
      <RouteMap
        locationEnabled={!!trip && !['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(trip.status)}
        height={SCREEN_HEIGHT}
        origin={mapOrigin ?? undefined}
        route={map?.route}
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

      {/* ── Floating Header Overlay ── */}
      <SafeAreaView edges={['top']} className="absolute top-0 left-0 right-0 z-10">
        <View className="mx-4 mt-2 px-2.5 py-2 flex-row items-center justify-between rounded-2xl bg-surface/95 border border-neutral-100 shadow-md">
          <View className="flex-row items-center flex-1 mr-2">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Quay lại"
              className="w-11 h-11 rounded-full bg-surface-muted items-center justify-center mr-2.5 active:bg-neutral-200"
            >
              <Icon icon={ChevronLeft} size="md" tone="ink" />
            </Pressable>

            <View className="flex-1">
              <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                {isDriver ? 'Chuyến đi của bạn' : 'Chi tiết chuyến đi'}
              </Text>
              {trip && (
                <Text className="text-[11px] text-muted">
                  #{`RS-${trip.id.slice(0, 6).toUpperCase()}`} ·{' '}
                  {formatDateTime(trip.departureTime)}
                </Text>
              )}
            </View>
          </View>

          {trip && (
            <Pressable
              onPress={handleShareTrip}
              accessibilityRole="button"
              accessibilityLabel="Chia sẻ chuyến đi"
              className="w-11 h-11 rounded-full bg-surface-muted items-center justify-center active:bg-neutral-200"
            >
              <Icon icon={Share2} size="sm" tone="muted" />
            </Pressable>
          )}
        </View>
      </SafeAreaView>

      {isDriver &&
        sheetIndex !== 2 &&
        (selectedMarker || passengerSummary.error || passengerMap.missingPoints > 0) && (
          <View
            style={{ position: 'absolute', top: insets.top + 88, left: 16, right: 16, zIndex: 20 }}
            className="bg-surface rounded-2xl p-3 shadow-md"
          >
            {selectedMarker ? (
              <>
                <View className="flex-row items-center justify-between">
                  <Text className="font-bold text-ink flex-1">{selectedMarker.title}</Text>
                  <Pressable
                    accessibilityLabel="Đóng thông tin điểm khách"
                    onPress={() => setSelectedMarkerId(undefined)}
                    className="min-h-11 min-w-11 items-center justify-center"
                  >
                    <Text className="text-muted text-lg">×</Text>
                  </Pressable>
                </View>
                <ScrollView style={{ maxHeight: 160 }}>
                  <Text className="text-sm text-ink leading-5">{selectedMarker.detail}</Text>
                </ScrollView>
              </>
            ) : passengerSummary.error ? (
              <Pressable onPress={() => void passengerSummary.refetch().catch(() => {})}>
                <Text className="text-sm text-danger-strong">
                  Chưa tải được điểm đón/trả của khách. Nhấn để thử lại.
                </Text>
              </Pressable>
            ) : (
              <Text className="text-sm text-muted">
                Một số điểm khách chưa có tọa độ trên bản đồ.
              </Text>
            )}
          </View>
        )}

      {/* ── Draggable BottomSheet with Trip Details ── */}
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
        {/* Peek summary bar when sheet is collapsed to 16% */}
        {sheetIndex === 0 && (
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
        )}

        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + insets.bottom }]}
        >
          {/* Quick Snap Header */}
          <View className="flex-row items-center justify-between pb-2.5 px-1">
            <Text className="text-xs font-bold text-muted uppercase tracking-wider">
              {isDriver ? 'Thông tin chuyến lái' : 'Thông tin chi tiết'}
            </Text>
            {sheetIndex === 1 && (
              <Pressable onPress={() => sheetRef.current?.snapToIndex(2)} hitSlop={8}>
                <Text className="text-xs font-bold text-primary">Xem toàn bộ ▲</Text>
              </Pressable>
            )}
            {sheetIndex === 2 && (
              <Pressable onPress={() => sheetRef.current?.snapToIndex(0)} hitSlop={8}>
                <Text className="text-xs font-bold text-primary">Xem bản đồ ▼</Text>
              </Pressable>
            )}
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
              {trip.status === 'COMPLETED' && (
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
              )}
            </>
          ) : (
            <>
              {/* ── Card 1: Driver & Vehicle ── */}
              <View className="bg-surface rounded-2xl p-5 border border-neutral-100 mb-3">
                <View className="flex-row items-center">
                  <View className="w-12 h-12 rounded-full bg-primary-soft items-center justify-center mr-3.5">
                    <Text className="text-primary font-bold text-lg">
                      {trip?.driver?.fullName ? trip.driver.fullName.charAt(0).toUpperCase() : 'TX'}
                    </Text>
                  </View>

                  <View className="flex-1">
                    <View className="flex-row items-center">
                      <Text className="text-base font-bold text-ink mr-1.5" numberOfLines={1}>
                        {trip?.driver?.fullName || 'Tài xế'}
                      </Text>
                      <Icon icon={ShieldCheck} size="sm" tone="primary" />
                    </View>

                    <View className="flex-row items-center mt-0.5">
                      {driverRating ? (
                        <>
                          <Icon icon={Star} size="xs" tone="star" filled />
                          <Text className="text-xs font-bold text-ink ml-1">{driverRating}</Text>
                          <Text className="text-xs text-muted ml-1">
                            · {trip?.driver?.reviewCountAsDriver} đánh giá
                          </Text>
                        </>
                      ) : (
                        <Text className="text-xs text-muted">
                          {ratingUnavailableLabel(trip?.driver?.reviewCountAsDriver)}
                        </Text>
                      )}
                    </View>

                    {trip?.driver?.phone && (
                      <View className="flex-row items-center mt-1">
                        <Icon icon={Phone} size="xs" tone="primary" />
                        <Text className="text-xs font-semibold text-primary ml-1.5">
                          {trip.driver.phone}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Vehicle row */}
                <View className="flex-row items-center justify-between mt-4 pt-3 border-t border-neutral-100">
                  <View className="flex-row items-center flex-1 mr-2">
                    <Icon icon={Car} size="sm" tone="muted" />
                    <Text className="text-xs font-semibold text-ink ml-2" numberOfLines={1}>
                      {trip?.vehicle
                        ? `${trip.vehicle.make} ${trip.vehicle.model}`
                        : 'Chưa có thông tin xe'}
                    </Text>
                  </View>

                  {trip?.vehicle?.plateNumber && (
                    <View className="bg-primary-soft px-2.5 py-1 rounded-lg border border-primary-border">
                      <Text className="text-xs font-mono font-bold text-primary-strong">
                        {trip.vehicle.plateNumber}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              <TripItinerary stops={sortedStops} />
            </>
          )}
          {/* ── Action Button ── */}
          <View className="bg-surface rounded-2xl p-4 border border-neutral-100 mb-6">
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
                onPress={() =>
                  router.push({ pathname: '/booking/review', params: { tripId: id ?? '' } })
                }
              >
                Chọn điểm và xem giá
              </Button>
            )}
          </View>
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
    shadowColor: '#000',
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
