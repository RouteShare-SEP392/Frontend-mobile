import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Share,
  Dimensions,
  StyleSheet,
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
  Minus,
  Plus,
  MessageSquare,
  ArrowRight,
  Share2,
  Users,
  AlertCircle,
} from 'lucide-react-native';
import { RouteMap } from '@/components/map/route-map';
import { useAuth } from '@/context/auth.context';
import { TRIP_DETAIL_QUERY } from '@/graphql/queries/trip.queries';
import { useTripSearchStore } from '@/stores/use-search-store';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SHEET_DEFAULT_RATIO = 0.52;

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
    departureTime: string;
    estimatedArrivalTime: string;
    totalSeatsOffered: number;
    availableSeats: number;
    luggageAllowed: string;
    isInstantBooking: boolean;
    totalDistanceKm: number;
    totalDurationMinutes: number;
    status: 'DRAFT' | 'PUBLISHED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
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
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const searchStore = useTripSearchStore();
  const insets = useSafeAreaInsets();

  const [seats, setSeats] = useState(1);
  const [isSaved, setIsSaved] = useState(false);
  const [message, setMessage] = useState('');

  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['16%', '52%', '90%'], []);
  const [sheetIndex, setSheetIndex] = useState(1);

  // Fetch real trip details if id exists
  const { data, loading, error } = useQuery<TripDetailData>(TRIP_DETAIL_QUERY, {
    variables: { id },
    skip: !id,
    fetchPolicy: 'cache-and-network',
  });

  const trip = data?.tripDetail;
  const isDriver = !!(trip && user && trip.driverId === user.id);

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

  const maxSeats = trip ? trip.availableSeats : 3;
  const pricePerSeat = trip?.pricing?.baseCostPerKm
    ? Math.round((trip.totalDistanceKm * trip.pricing.baseCostPerKm) / 1000) * 1000
    : 45000;
  const totalPrice = seats * pricePerSeat;

  const handleIncrement = () => {
    if (seats < maxSeats) setSeats(seats + 1);
  };

  const handleDecrement = () => {
    if (seats > 1) setSeats(seats - 1);
  };

  const handleShareTrip = async () => {
    if (!trip) return;
    try {
      await Share.share({
        message: `Ghép xe RouteShare: Tuyến ${mapOrigin.label} đi ${mapDestination.label}. Khởi hành lúc ${new Date(trip.departureTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}. Còn ${trip.availableSeats} chỗ trống!`,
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

      {/* ── Draggable BottomSheet with Trip Details ── */}
      <BottomSheet
        ref={sheetRef}
        index={1}
        snapPoints={snapPoints}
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

          {/* ── Card 1: Driver & Vehicle ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-13 h-13 rounded-full bg-emerald-100 items-center justify-center mr-3.5">
                  <Text className="text-emerald-800 font-bold text-lg">
                    {trip?.driver?.fullName ? trip.driver.fullName.charAt(0).toUpperCase() : 'TX'}
                  </Text>
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center">
                    <Text className="text-base font-bold text-gray-900 mr-1.5" numberOfLines={1}>
                      {trip?.driver?.fullName || 'Quốc Huy'}
                    </Text>
                    <ShieldCheck size={16} color="#059669" />
                  </View>

                  <View className="flex-row items-center mt-0.5">
                    <Star size={12} color="#f59e0b" fill="#f59e0b" />
                    <Text className="text-xs font-bold text-gray-800 ml-1">
                      {trip?.driver?.ratingAsDriver?.toFixed(1) ?? '5.0'}
                    </Text>
                    <Text className="text-xs text-gray-400 ml-1">
                      · {trip?.driver?.totalRidesAsDriver ?? 0} chuyến
                    </Text>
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

          {/* ── Card 2: Route Stops ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
            <Text className="text-[11px] uppercase font-bold text-gray-400 tracking-wider mb-3">
              Lộ trình di chuyển
            </Text>

            <View className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100">
              <View className="flex-row items-start">
                <View className="items-center mr-3 pt-1">
                  <View className="w-3.5 h-3.5 rounded-full bg-emerald-600" />
                  <View className="w-0.5 h-10 bg-gray-200 my-1" />
                  <View className="w-3.5 h-3.5 rounded-sm bg-orange-500" />
                </View>

                <View className="flex-1">
                  <View className="pb-3">
                    <Text className="text-[11px] font-bold text-gray-500 uppercase">
                      ĐIỂM ĐÓN ({trip ? formatDateTime(trip.departureTime).split('·')[0] : '07:00'})
                    </Text>
                    <Text className="text-sm font-bold text-gray-900 mt-0.5" numberOfLines={2}>
                      {mapOrigin.label}
                    </Text>
                  </View>

                  <View className="pt-2">
                    <Text className="text-[11px] font-bold text-gray-500 uppercase">
                      ĐIỂM TRẢ (
                      {trip?.estimatedArrivalTime
                        ? formatDateTime(trip.estimatedArrivalTime).split('·')[0]
                        : '08:00'}
                      )
                    </Text>
                    <Text className="text-sm font-bold text-gray-900 mt-0.5" numberOfLines={2}>
                      {mapDestination.label}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* ── Card 3: Seats & Fare Info ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
            {isDriver ? (
              /* Driver View: Trip summary & capacity */
              <View>
                <Text className="text-sm font-bold text-gray-900 mb-3">
                  Tình trạng ghế & Chi phí
                </Text>

                <View className="bg-emerald-50/60 rounded-2xl p-3.5 border border-emerald-100 mb-3 flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Users size={16} color="#059669" />
                    <Text className="text-xs font-bold text-emerald-900 ml-2">Ghế chia sẻ:</Text>
                  </View>
                  <Text className="text-sm font-bold text-emerald-800">
                    Còn {trip?.availableSeats}/{trip?.totalSeatsOffered} ghế trống
                  </Text>
                </View>

                <View className="flex-row justify-between py-1.5 border-b border-gray-100">
                  <Text className="text-xs text-gray-500">Tổng quãng đường:</Text>
                  <Text className="text-xs font-bold text-gray-800">
                    {trip?.totalDistanceKm} km (~{trip?.totalDurationMinutes} phút)
                  </Text>
                </View>

                <View className="flex-row justify-between py-1.5 border-b border-gray-100">
                  <Text className="text-xs text-gray-500">Đơn giá san sẻ / km:</Text>
                  <Text className="text-xs font-bold text-emerald-700">
                    {trip?.pricing?.baseCostPerKm?.toLocaleString('vi-VN')} đ/km
                  </Text>
                </View>

                <View className="flex-row justify-between items-center py-2">
                  <Text className="text-sm font-bold text-gray-900">Chi phí dự kiến thu:</Text>
                  <Text className="text-base font-bold text-emerald-700">
                    {trip?.pricing?.totalEstimatedFare?.toLocaleString('vi-VN')} đ
                  </Text>
                </View>
              </View>
            ) : (
              /* Passenger View: Seat selection & booking fare */
              <View>
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="text-sm font-bold text-gray-900">Số chỗ bạn cần</Text>
                  <Text className="text-xs text-gray-400">
                    Còn {trip?.availableSeats ?? 3} chỗ trống
                  </Text>
                </View>

                {/* Counter */}
                <View className="flex-row items-center justify-center space-x-3 my-2">
                  <TouchableOpacity
                    onPress={handleDecrement}
                    disabled={seats <= 1}
                    className="w-11 h-11 rounded-2xl bg-gray-100 items-center justify-center active:bg-gray-200 mr-3"
                  >
                    <Minus size={18} color={seats <= 1 ? '#d1d5db' : '#374151'} />
                  </TouchableOpacity>

                  <View className="bg-emerald-50 px-8 py-2.5 rounded-2xl border border-emerald-200">
                    <Text className="text-base font-bold text-emerald-800">{seats} chỗ</Text>
                  </View>

                  <TouchableOpacity
                    onPress={handleIncrement}
                    disabled={seats >= maxSeats}
                    className="w-11 h-11 rounded-2xl bg-gray-100 items-center justify-center active:bg-gray-200 ml-3"
                  >
                    <Plus size={18} color={seats >= maxSeats ? '#d1d5db' : '#374151'} />
                  </TouchableOpacity>
                </View>

                {/* Cost breakdown */}
                <View className="mt-4 pt-3 border-t border-gray-100">
                  <View className="flex-row justify-between py-1">
                    <Text className="text-xs text-gray-500">Cự ly chặng di chuyển:</Text>
                    <Text className="text-xs font-bold text-gray-800">
                      {trip?.totalDistanceKm ?? 9.0} km
                    </Text>
                  </View>

                  <View className="flex-row justify-between py-1">
                    <Text className="text-xs text-gray-500">Đơn giá xăng xe:</Text>
                    <Text className="text-xs font-bold text-emerald-700">
                      {trip?.pricing?.baseCostPerKm?.toLocaleString('vi-VN')} đ/km
                    </Text>
                  </View>

                  <View className="h-[1px] bg-gray-100 my-2" />

                  <View className="flex-row justify-between items-center py-1">
                    <Text className="text-sm font-bold text-gray-900">
                      Tổng cộng ({seats} ghế):
                    </Text>
                    <Text className="text-base font-bold text-emerald-700">
                      {totalPrice.toLocaleString('vi-VN')} đ
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* ── Card 4: Note / Luggage ── */}
          {isDriver ? (
            trip?.driverNotes ? (
              <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
                <Text className="text-xs font-bold text-gray-800 mb-1">Ghi chú của bạn:</Text>
                <Text className="text-xs text-gray-600 leading-5">{trip.driverNotes}</Text>
              </View>
            ) : null
          ) : (
            <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
              <View className="flex-row items-center mb-2">
                <MessageSquare size={16} color="#059669" />
                <Text className="text-xs font-bold text-gray-800 ml-2">
                  Lời nhắn gửi tài xế (tùy chọn)
                </Text>
              </View>
              <TextInput
                value={message}
                onChangeText={setMessage}
                placeholder="Ví dụ: Em đón ở cổng chính, mặc áo khoác đỏ..."
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={2}
                className="bg-gray-50 rounded-2xl p-3.5 text-xs text-gray-800 border border-gray-200 mt-1"
              />
            </View>
          )}

          {/* ── Card 5: Action Button ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-6">
            {isDriver ? (
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                    Trạng thái chuyến đi
                  </Text>
                  <Text className="text-sm font-bold text-emerald-700 mt-0.5">
                    {trip?.status === 'PUBLISHED' ? 'Sẵn sàng đón khách' : trip?.status}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => router.push('/(tabs)/my-trips')}
                  activeOpacity={0.8}
                  className="bg-emerald-600 py-3 px-5 rounded-2xl flex-row items-center shadow-md shadow-emerald-600/20"
                >
                  <Text className="text-white font-bold text-xs mr-1.5">Về danh sách chuyến</Text>
                  <ArrowRight size={14} color="#ffffff" />
                </TouchableOpacity>
              </View>
            ) : (
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                    Tổng cộng ({seats} chỗ)
                  </Text>
                  <Text className="text-lg font-bold text-gray-900 mt-0.5">
                    {totalPrice.toLocaleString('vi-VN')} đ
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => router.push('/booking-status')}
                  activeOpacity={0.8}
                  className="bg-emerald-600 py-3 px-5 rounded-2xl flex-row items-center shadow-md shadow-emerald-600/20"
                >
                  <Text className="text-white font-bold text-xs mr-1.5">Gửi yêu cầu đặt chỗ</Text>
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
