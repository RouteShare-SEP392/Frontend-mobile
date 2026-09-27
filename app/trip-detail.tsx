import React, { useState, useMemo, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, Dimensions, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import {
  ChevronLeft,
  Star,
  Phone,
  Car,
  ShieldCheck,
  Minus,
  Plus,
  MessageSquare,
  ArrowRight,
} from 'lucide-react-native';
import { RouteMap } from '@/components/map/route-map';
import { useTripSearchStore } from '@/stores/use-search-store';
import { useTripFare } from '@/hooks/use-trip-fare';
import { formatFareRange, formatKm, formatVnd } from '@/lib/cost-estimate';
import { StopSelectorCard } from '@/components/trip-detail/stop-selector-card';
import { colors } from '@/theme/colors';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SHEET_DEFAULT_RATIO = 0.52;

export default function TripDetailScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const insets = useSafeAreaInsets();
  const seatsNeeded = useTripSearchStore((state) => state.seatsNeeded);
  const [requestedSeats, setSeats] = useState(seatsNeeded);
  const [message, setMessage] = useState('');

  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['16%', '52%', '90%'], []);
  const [sheetIndex, setSheetIndex] = useState(1);

  // The exact per-driver fare is calculated here only — the results list
  // shows a single system estimate. Price follows the chosen pickup/drop-off.
  const fare = useTripFare(tripId);
  const { trip, maxSeats } = fare;
  // The search allows up to 4 seats; this trip may have fewer free.
  const seats = Math.min(requestedSeats, maxSeats);
  const totalLabel = formatVnd(fare.pricePerSeat * seats);

  const fitPadding = useMemo(
    () => ({
      top: insets.top + 80,
      bottom: SCREEN_HEIGHT * SHEET_DEFAULT_RATIO + 24,
    }),
    [insets.top],
  );

  const handleIncrement = () => {
    if (seats < maxSeats) setSeats(seats + 1);
  };

  const handleDecrement = () => {
    if (seats > 1) setSeats(seats - 1);
  };

  const handleSubmitBooking = () => {
    router.push('/booking-status');
  };

  return (
    <View className="flex-1 bg-gray-100">
      {/* ── Background Route Map ── */}
      <RouteMap
        height={SCREEN_HEIGHT}
        origin={fare.pickup}
        destination={fare.dropoff}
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
              className="w-9 h-9 rounded-full bg-canvas items-center justify-center mr-2.5 active:bg-gray-100"
            >
              <ChevronLeft size={20} color={colors.textStrong} />
            </TouchableOpacity>

            <View className="flex-1">
              <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                Chi tiết chuyến đi
              </Text>
              <Text className="text-[11px] text-muted">
                {trip.tripCode} · Khởi hành {fare.departureLabel}
              </Text>
            </View>
          </View>

          <View className="bg-gray-100 px-2.5 py-1 rounded-full">
            <Text className="text-[10px] font-semibold text-muted">Chưa đặt chỗ</Text>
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
              <View className="w-9 h-9 rounded-full bg-brand-50 items-center justify-center mr-2.5">
                <Text className="text-brand-900 font-bold text-sm">{trip.driver.initials}</Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-center">
                  <Text className="text-xs font-bold text-ink" numberOfLines={1}>
                    {trip.driver.name}
                  </Text>
                  <Text className="text-[11px] text-muted ml-1.5">
                    · {trip.driver.vehiclePlate}
                  </Text>
                </View>
                <Text className="text-[11px] text-brand-700 font-medium mt-0.5" numberOfLines={1}>
                  {fare.pickup.label} → {fare.dropoff.label}
                </Text>
              </View>
            </View>
            <View className="bg-brand-700 px-3 py-1.5 rounded-xl">
              <Text className="text-xs font-bold text-white">{totalLabel} ▲</Text>
            </View>
          </TouchableOpacity>
        )}

        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + insets.bottom }]}
        >
          {/* Quick Snap Header */}
          <View className="flex-row items-center justify-between pb-2.5 px-1">
            <Text className="text-xs font-bold text-muted uppercase tracking-wider">
              Thông tin chuyến đi
            </Text>
            {sheetIndex === 1 && (
              <TouchableOpacity onPress={() => sheetRef.current?.snapToIndex(2)} hitSlop={8}>
                <Text className="text-xs font-bold text-brand-700">Xem toàn bộ ▲</Text>
              </TouchableOpacity>
            )}
            {sheetIndex === 2 && (
              <TouchableOpacity onPress={() => sheetRef.current?.snapToIndex(0)} hitSlop={8}>
                <Text className="text-xs font-bold text-brand-700">Xem bản đồ ▼</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* ── Card 1: Driver & Vehicle ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-13 h-13 rounded-full bg-brand-50 items-center justify-center mr-3.5">
                  <Text className="text-brand-900 font-bold text-xl">{trip.driver.initials}</Text>
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center">
                    <Text className="text-base font-bold text-ink mr-1.5">{trip.driver.name}</Text>
                    <ShieldCheck size={16} color={colors.primary} />
                  </View>

                  <View className="flex-row items-center mt-0.5">
                    <Star size={12} color={colors.star} fill={colors.star} />
                    <Text className="text-xs font-bold text-ink ml-1">{trip.driver.rating}</Text>
                    <Text className="text-xs text-muted ml-1">
                      · {trip.driver.completedTripsCount ?? 0} chuyến lái
                    </Text>
                  </View>

                  <View className="flex-row items-center mt-1">
                    <Phone size={12} color={colors.primary} />
                    <Text className="text-xs font-semibold text-brand-900 ml-1.5">
                      {trip.driver.phone}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Vehicle row */}
            <View className="flex-row items-center justify-between mt-4 pt-3 border-t border-gray-100">
              <View className="flex-row items-center">
                <Car size={15} color={colors.textSecondary} />
                <Text className="text-xs font-semibold text-ink ml-2">
                  {[trip.driver.vehicleName, trip.driver.vehicleColor].filter(Boolean).join(' · ')}
                </Text>
              </View>

              <View className="bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-200">
                <Text className="text-xs font-mono font-bold text-brand-900">
                  {trip.driver.vehiclePlate}
                </Text>
              </View>
            </View>
          </View>

          {/* ── Card 2: Pickup & Dropoff among the driver's stops ── */}
          <StopSelectorCard
            pickup={fare.pickup}
            dropoff={fare.dropoff}
            pricePerSeat={fare.pricePerSeat}
            pickupOptions={fare.pickupOptions}
            dropoffOptions={fare.dropoffOptions}
            onSelectPickup={fare.selectPickup}
            onSelectDropoff={fare.selectDropoff}
          />

          {/* ── Card 3: Seats & Pricing ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-sm font-bold text-ink">Số chỗ bạn cần</Text>
              <Text className="text-xs text-muted">Tối đa {maxSeats} chỗ</Text>
            </View>

            {/* Counter */}
            <View className="flex-row items-center justify-center space-x-3 my-2">
              <TouchableOpacity
                onPress={handleDecrement}
                disabled={seats <= 1}
                className="w-11 h-11 rounded-2xl bg-gray-100 items-center justify-center active:bg-gray-200 mr-3"
              >
                <Minus size={18} color={seats <= 1 ? colors.borderStrong : colors.textBody} />
              </TouchableOpacity>

              <View className="bg-brand-50 px-8 py-2.5 rounded-2xl border border-brand-200">
                <Text className="text-base font-bold text-brand-900">{seats} chỗ</Text>
              </View>

              <TouchableOpacity
                onPress={handleIncrement}
                disabled={seats >= maxSeats}
                className="w-11 h-11 rounded-2xl bg-gray-100 items-center justify-center active:bg-gray-200 ml-3"
              >
                <Plus size={18} color={seats >= maxSeats ? colors.borderStrong : colors.textBody} />
              </TouchableOpacity>
            </View>

            {/* Cost breakdown */}
            <View className="mt-4 pt-3 border-t border-gray-100">
              <View className="flex-row justify-between py-1">
                <Text className="text-xs text-muted">Cự ly chặng đón - trả:</Text>
                <Text className="text-xs font-bold text-ink">{formatKm(fare.distanceKm)}</Text>
              </View>

              <View className="flex-row justify-between py-1">
                <Text className="text-xs text-muted">Đơn giá cấu hình:</Text>
                <Text className="text-xs font-bold text-brand-700">
                  {formatVnd(fare.ratePerKm)}/km
                </Text>
              </View>

              <View className="flex-row justify-between py-1">
                <Text className="text-xs text-muted">Đơn giá mỗi ghế:</Text>
                <Text className="text-xs font-bold text-ink">{formatVnd(fare.pricePerSeat)}</Text>
              </View>

              {fare.estimate && (
                <View className="flex-row justify-between py-1">
                  <Text className="text-xs text-muted">Giá dự kiến lúc tìm:</Text>
                  <Text className="text-xs text-muted">{formatFareRange(fare.estimate)}</Text>
                </View>
              )}

              <View className="h-[1px] bg-gray-100 my-2" />

              <View className="flex-row justify-between items-center py-1">
                <Text className="text-sm font-bold text-ink">Tổng cộng ({seats} ghế):</Text>
                <Text className="text-base font-bold text-brand-700">{totalLabel}</Text>
              </View>
            </View>
          </View>

          {/* ── Card 4: Note to Driver ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
            <View className="flex-row items-center mb-2">
              <MessageSquare size={16} color={colors.primary} />
              <Text className="text-xs font-bold text-ink ml-2">
                Lời nhắn gửi tài xế (tùy chọn)
              </Text>
            </View>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Ví dụ: Em đón ở cổng chính, mặc áo khoác đỏ..."
              placeholderTextColor={colors.textSubtle}
              multiline
              numberOfLines={2}
              className="bg-canvas rounded-2xl p-3.5 text-xs text-ink border border-gray-200 mt-1"
            />
          </View>

          {/* ── Card 5: Action Button ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-6 flex-row items-center justify-between">
            <View>
              <Text className="text-[10px] uppercase font-bold text-muted tracking-wider">
                Tổng cộng ({seats} chỗ)
              </Text>
              <Text className="text-lg font-bold text-ink mt-0.5">{totalLabel}</Text>
            </View>

            <TouchableOpacity
              onPress={handleSubmitBooking}
              activeOpacity={0.8}
              className="bg-brand-700 py-3 px-5 rounded-2xl flex-row items-center shadow-md shadow-brand-700/20"
            >
              <Text className="text-white font-bold text-xs mr-1.5">Gửi yêu cầu đặt chỗ</Text>
              <ArrowRight size={14} color={colors.white} />
            </TouchableOpacity>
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
