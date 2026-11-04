import { StartTripButton } from '@/components/active-trip/start-trip-button';
import { TripItinerary } from '@/components/trip-detail/trip-itinerary';
import { displayRating } from '@/lib/review-rules';
import { storedTripMap } from '@/lib/stored-trip-itinerary';
import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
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
import {
  ChevronLeft,
  Star,
  Phone,
  Car,
  Heart,
  ShieldCheck,
  ArrowRight,
  Share2,
  AlertCircle,
} from 'lucide-react-native';
import { RouteMap } from '@/components/map/route-map';
import { useAuth } from '@/context/auth.context';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { useTripSearchStore } from '@/stores/use-search-store';
import { CancelledTripMockCard } from '@/components/trip-detail/cancelled-trip-mock-card';
import { DriverCancelTrip } from '@/components/trip-detail/driver-cancel-trip';
import { DriverTripPanel } from '@/components/trip-detail/driver-trip-panel';
import { canCancelTrip } from '@/lib/trip-cancellation';
import { useMockTripCancellationsStore } from '@/stores/use-mock-trip-cancellations-store';
import { FareBreakdownLink } from '@/components/fare-breakdown/fare-breakdown-link';

import { DRIVER_TRIP_SUMMARY_QUERY } from '@/graphql/queries/booking.queries';
import type { DriverTripSummary } from '@/types/driver-trip-summary';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { driverPassengerMarkers } from '@/lib/driver-passenger-markers';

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

  const [isSaved, setIsSaved] = useState(false);

  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['16%', '52%', '90%'], []);
  const [sheetIndex, setSheetIndex] = useState(1);

  // Fetch real trip details if id exists
  const { data, loading, error, refetch } = useQuery<TripDetailData>(TRIP_DETAIL_QUERY, {
    variables: { id },
    skip: !id || !visible,
    fetchPolicy: 'cache-and-network',
  });

  const trip = data?.tripDetail;
  const driverRating = displayRating(
    trip?.driver?.ratingAsDriver,
    trip?.driver?.totalRidesAsDriver,
  );
  const map = useMemo(() => (trip ? storedTripMap(trip) : undefined), [trip]);
  const isDriver = !!(trip && user && trip.driverId === user.id);
  const mockCancellation = useMockTripCancellationsStore((s) =>
    id ? s.cancellations[id] : undefined,
  );
  const undoMockCancel = useMockTripCancellationsStore((s) => s.undoCancel);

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

  // Sorted stops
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
        message: `Ghép xe RouteShare: Tuyến ${mapOrigin.label} đi ${mapDestination.label}. Khởi hành lúc ${new Date(trip.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}. Chọn điểm đón/trả để kiểm tra chỗ trống.`,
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
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#059669" />
        <Text className="text-xs text-gray-500 mt-2">Đang tải thông tin chuyến đi...</Text>
      </SafeAreaView>
    );
  }

  if (error && !trip) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center px-6">
        <AlertCircle size={40} color="#ef4444" />
        <Text className="text-base font-bold text-gray-800 mt-3">Không tìm thấy chuyến đi</Text>
        <Text className="text-xs text-red-500 text-center mt-1">
          {error.message || 'Chuyến đi có thể đã bị huỷ hoặc liên kết không hợp lệ.'}
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-5 bg-emerald-500 px-6 py-2.5 rounded-xl"
        >
          <Text className="text-white text-xs font-bold">Quay lại</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      {/* ── Background Route Map ── */}
      <RouteMap
        height={SCREEN_HEIGHT}
        origin={mapOrigin}
        route={map?.route}
        waypointMarkers={waypointMarkers}
        onMarkerPress={(marker) => {
          if (marker.id?.startsWith('passenger:')) setSelectedMarkerId(marker.id);
        }}
        destination={mapDestination}
        showDetailTags={false}
        interactive
        fitPadding={fitPadding}
        allowFullscreen={false}
      />

      {/* ── Floating Header Overlay ── */}
      <SafeAreaView edges={['top']} className="absolute top-0 left-0 right-0 z-10">
        <View className="mx-4 mt-2 px-3.5 py-2.5 flex-row items-center justify-between rounded-2xl bg-white/95 border border-gray-100 shadow-md">
          <View className="flex-row items-center flex-1 mr-2">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center mr-2.5 active:bg-gray-200"
            >
              <ChevronLeft size={20} color="#1f2937" />
            </TouchableOpacity>

            <View className="flex-1">
              <Text className="text-sm font-bold text-gray-900" numberOfLines={1}>
                {isDriver ? 'Chuyến đi của bạn' : 'Chi tiết chuyến đi'}
              </Text>
              <Text className="text-[11px] text-gray-400">
                #{trip ? `RS-${trip.id.slice(0, 6).toUpperCase()}` : 'RS-4821'} ·{' '}
                {trip ? formatDateTime(trip.departureTime) : 'Hôm nay'}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center space-x-1.5">
            {trip && (
              <TouchableOpacity
                onPress={handleShareTrip}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center mr-1 active:bg-gray-200"
              >
                <Share2 size={15} color="#4b5563" />
              </TouchableOpacity>
            )}

            <View
              className={`px-2.5 py-1 rounded-full border ${
                isDriver ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-100 border-gray-200'
              }`}
            >
              <Text
                className={`text-[10px] font-bold ${isDriver ? 'text-emerald-700' : 'text-gray-600'}`}
              >
                {isDriver ? 'Bạn là tài xế' : 'Chưa đặt chỗ'}
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      {isDriver &&
        sheetIndex !== 2 &&
        (selectedMarker || passengerSummary.error || passengerMap.missingPoints > 0) && (
          <View
            style={{ position: 'absolute', top: insets.top + 88, left: 16, right: 16, zIndex: 20 }}
            className="bg-white rounded-2xl p-3 shadow-md"
          >
            {selectedMarker ? (
              <>
                <View className="flex-row items-center justify-between">
                  <Text className="font-bold text-ink flex-1">{selectedMarker.title}</Text>
                  <TouchableOpacity
                    accessibilityLabel="Đóng thông tin điểm khách"
                    onPress={() => setSelectedMarkerId(undefined)}
                    className="min-h-11 min-w-11 items-center justify-center"
                  >
                    <Text className="text-muted text-lg">×</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView style={{ maxHeight: 160 }}>
                  <Text className="text-sm text-ink leading-5">{selectedMarker.detail}</Text>
                </ScrollView>
              </>
            ) : passengerSummary.error ? (
              <TouchableOpacity onPress={() => void passengerSummary.refetch().catch(() => {})}>
                <Text className="text-sm text-red-600">
                  Chưa tải được điểm đón/trả của khách. Nhấn để thử lại.
                </Text>
              </TouchableOpacity>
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
          <TouchableOpacity
            onPress={() => sheetRef.current?.snapToIndex(1)}
            activeOpacity={0.8}
            className="px-5 py-1 flex-row items-center justify-between"
          >
            <View className="flex-row items-center flex-1 mr-3">
              <View className="w-9 h-9 rounded-full bg-emerald-100 items-center justify-center mr-2.5">
                <Text className="text-emerald-800 font-bold text-sm">
                  {trip?.driver?.fullName ? trip.driver.fullName.charAt(0).toUpperCase() : 'TX'}
                </Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-center">
                  <Text className="text-xs font-bold text-gray-900" numberOfLines={1}>
                    {trip?.driver?.fullName || 'Tài xế'}
                  </Text>
                  <Text className="text-[11px] text-gray-400 ml-1.5">
                    · {trip?.vehicle?.plateNumber || '51G-119.02'}
                  </Text>
                </View>
                <Text className="text-[11px] text-emerald-700 font-medium mt-0.5" numberOfLines={1}>
                  {mapOrigin.label} → {mapDestination.label}
                </Text>
              </View>
            </View>
            <View className="bg-emerald-600 px-3 py-1.5 rounded-xl">
              <Text className="text-xs font-bold text-white">Chi tiết ▲</Text>
            </View>
          </TouchableOpacity>
        )}

        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + insets.bottom }]}
        >
          {/* Quick Snap Header */}
          <View className="flex-row items-center justify-between pb-2.5 px-1">
            <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              {isDriver ? 'Thông tin chuyến lái' : 'Thông tin chi tiết'}
            </Text>
            {sheetIndex === 1 && (
              <TouchableOpacity onPress={() => sheetRef.current?.snapToIndex(2)} hitSlop={8}>
                <Text className="text-xs font-bold text-emerald-700">Xem toàn bộ ▲</Text>
              </TouchableOpacity>
            )}
            {sheetIndex === 2 && (
              <TouchableOpacity onPress={() => sheetRef.current?.snapToIndex(0)} hitSlop={8}>
                <Text className="text-xs font-bold text-emerald-700">Xem bản đồ ▼</Text>
              </TouchableOpacity>
            )}
          </View>

          {isDriver && trip && mockCancellation && canCancelTrip(trip.status) ? (
            <CancelledTripMockCard
              cancellation={mockCancellation}
              onUndo={() => undoMockCancel(trip.id)}
            />
          ) : isDriver && trip ? (
            <>
              <StartTripButton
                tripId={trip.id}
                status={trip.status}
                departureTime={trip.departureTime}
                onRefresh={refetch}
              />
              <DriverTripPanel trip={trip} statusLabel={TRIP_STATUS_LABELS[trip.status]} />
              {trip.status !== 'CANCELLED' && trip.status !== 'EXPIRED' && (
                <FareBreakdownLink tripId={trip.id} />
              )}
              <DriverCancelTrip
                tripId={trip.id}
                status={trip.status}
                departureTime={trip.departureTime}
                counts={passengerSummary.data?.driverTripSummary}
                refetchCounts={passengerSummary.refetch}
                refetchStatus={async () => (await refetch()).data?.tripDetail.status}
              />
              {trip.status === 'COMPLETED' && (
                <TouchableOpacity
                  accessibilityRole="button"
                  className="min-h-11 rounded-xl bg-brand-50 p-3 items-center justify-center mb-3"
                  onPress={() =>
                    router.push({ pathname: '/trip-reviews', params: { tripId: trip.id } })
                  }
                >
                  <Text className="text-brand-700 font-bold">Đánh giá khách</Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            <>
              {/* ── Card 1: Driver & Vehicle ── */}
              <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-13 h-13 rounded-full bg-emerald-100 items-center justify-center mr-3.5">
                      <Text className="text-emerald-800 font-bold text-lg">
                        {trip?.driver?.fullName
                          ? trip.driver.fullName.charAt(0).toUpperCase()
                          : 'TX'}
                      </Text>
                    </View>

                    <View className="flex-1">
                      <View className="flex-row items-center">
                        <Text
                          className="text-base font-bold text-gray-900 mr-1.5"
                          numberOfLines={1}
                        >
                          {trip?.driver?.fullName || 'Quốc Huy'}
                        </Text>
                        <ShieldCheck size={16} color="#059669" />
                      </View>

                      <View className="flex-row items-center mt-0.5">
                        {driverRating ? (
                          <>
                            <Star size={12} color="#f59e0b" fill="#f59e0b" />
                            <Text className="text-xs font-bold text-gray-800 ml-1">
                              {driverRating}
                            </Text>
                            <Text className="text-xs text-gray-400 ml-1">
                              · {trip?.driver?.totalRidesAsDriver} chuyến
                            </Text>
                          </>
                        ) : (
                          <Text className="text-xs text-gray-400">Chưa có đánh giá</Text>
                        )}
                      </View>

                      {trip?.driver?.phone && (
                        <View className="flex-row items-center mt-1">
                          <Phone size={12} color="#059669" />
                          <Text className="text-xs font-semibold text-emerald-800 ml-1.5">
                            {trip.driver.phone}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>

                  {!isDriver && (
                    <TouchableOpacity
                      onPress={() => setIsSaved(!isSaved)}
                      className={`flex-row items-center px-3 py-1.5 rounded-full border ${
                        isSaved ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <Heart
                        size={14}
                        color={isSaved ? '#ef4444' : '#6b7280'}
                        fill={isSaved ? '#ef4444' : 'none'}
                      />
                      <Text
                        className={`text-xs font-semibold ml-1 ${
                          isSaved ? 'text-red-600' : 'text-gray-600'
                        }`}
                      >
                        {isSaved ? 'Đã lưu' : 'Lưu'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Vehicle row */}
                <View className="flex-row items-center justify-between mt-4 pt-3 border-t border-gray-100">
                  <View className="flex-row items-center">
                    <Car size={15} color="#4b5563" />
                    <Text className="text-xs font-semibold text-gray-800 ml-2">
                      {trip?.vehicle
                        ? `${trip.vehicle.make} ${trip.vehicle.model}`
                        : 'Honda City · Trắng'}
                    </Text>
                  </View>

                  <View className="bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <Text className="text-xs font-mono font-bold text-emerald-800">
                      {trip?.vehicle?.plateNumber || '51G-119.02'}
                    </Text>
                  </View>
                </View>
              </View>

              <TripItinerary stops={sortedStops} />

              {/* ── Card 3: Seats & Fare Info ── */}
              <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
                <View>
                  <Text className="text-sm font-bold text-gray-900">Giá và ghế theo chặng</Text>
                  <Text className="text-xs text-gray-600 mt-2 leading-5">
                    Chọn điểm đón, điểm trả và số chỗ ở bước tiếp theo để xem giá dự kiến và kiểm
                    tra ghế trống trên từng chặng.
                  </Text>
                </View>
              </View>
            </>
          )}
          {/* ── Card 5: Action Button ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-6">
            {isDriver ? (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Về danh sách chuyến"
                onPress={() => router.push('/(tabs)/my-trips')}
                className="min-h-11 justify-center items-center"
              >
                <Text className="text-brand-700 font-semibold">Về danh sách chuyến</Text>
              </TouchableOpacity>
            ) : (
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                    Giá theo điểm đón/trả
                  </Text>
                  <Text className="text-lg font-bold text-gray-900 mt-0.5">
                    Xem ở bước tiếp theo
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() =>
                    router.push({ pathname: '/booking/review', params: { tripId: id ?? '' } })
                  }
                  activeOpacity={0.8}
                  className="bg-emerald-600 py-3 px-5 rounded-2xl flex-row items-center shadow-md shadow-emerald-600/20"
                >
                  <Text className="text-white font-bold text-xs mr-1.5">Chọn điểm và xem giá</Text>
                  <ArrowRight size={14} color="#ffffff" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  sheetHandle: {
    backgroundColor: '#d1d5db',
    width: 44,
    height: 4,
    borderRadius: 2,
  },
  sheetBackground: {
    backgroundColor: '#f9fafb',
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
