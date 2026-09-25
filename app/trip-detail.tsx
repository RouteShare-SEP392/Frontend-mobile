import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft,
  Star,
  Phone,
  Car,
  Heart,
  ShieldCheck,
  Compass,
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

export default function TripDetailScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const seatsNeeded = useTripSearchStore((state) => state.seatsNeeded);
  const [requestedSeats, setSeats] = useState(seatsNeeded);
  const [isSaved, setIsSaved] = useState(false);
  const [message, setMessage] = useState('');

  // The exact per-driver fare is calculated here only — the results list
  // shows a single system estimate. Price follows the chosen pickup/drop-off.
  const fare = useTripFare(tripId);
  const { trip, maxSeats } = fare;
  // The search allows up to 4 seats; this trip may have fewer free.
  const seats = Math.min(requestedSeats, maxSeats);
  const totalLabel = formatVnd(fare.pricePerSeat * seats);

  const handleIncrement = () => {
    if (seats < maxSeats) setSeats(seats + 1);
  };

  const handleDecrement = () => {
    if (seats > 1) setSeats(seats - 1);
  };

  const handleSubmitBooking = () => {
    router.push('/(tabs)/booking-status');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* ── Header ── */}
      <View className="px-4 py-2.5 flex-row items-center justify-between border-b border-gray-100 bg-white">
        <View className="flex-row items-center flex-1 mr-2">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center mr-3 active:bg-gray-100"
          >
            <ChevronLeft size={22} color="#1f2937" />
          </TouchableOpacity>

          <View>
            <Text className="text-base font-bold text-gray-900">Chi tiết chuyến đi</Text>
            <Text className="text-[11px] text-gray-400">{trip.tripCode}</Text>
          </View>
        </View>

        <View className="bg-gray-100 px-3 py-1 rounded-full">
          <Text className="text-xs font-semibold text-gray-600">Chưa đặt chỗ</Text>
        </View>
      </View>

      <ScrollView className="flex-1 bg-gray-50" showsVerticalScrollIndicator={false}>
        {/* ── Map Area with Detail Pins ── */}
        <View className="relative">
          <RouteMap
            height={200}
            origin={fare.pickup}
            destination={fare.dropoff}
            showDetailTags
            interactive
          />
          <TouchableOpacity className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white items-center justify-center shadow-md border border-gray-100">
            <Compass size={18} color="#059669" />
          </TouchableOpacity>
        </View>

        <View className="px-4 pt-3 pb-8">
          {/* ── Card 1: Driver & Vehicle ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1 mr-2">
                <View className="w-14 h-14 rounded-full bg-emerald-100 items-center justify-center mr-3.5">
                  <Text className="text-emerald-800 font-bold text-xl">{trip.driver.initials}</Text>
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center">
                    <Text className="text-lg font-bold text-gray-900 mr-1.5">
                      {trip.driver.name}
                    </Text>
                    <ShieldCheck size={16} color="#059669" />
                  </View>

                  <View className="flex-row items-center mt-0.5">
                    <Star size={12} color="#f59e0b" fill="#f59e0b" />
                    <Text className="text-xs font-bold text-gray-800 ml-1">
                      {trip.driver.rating}
                    </Text>
                    <Text className="text-xs text-gray-400 ml-1">
                      · {trip.driver.completedTripsCount ?? 0} chuyến lái
                    </Text>
                  </View>

                  <View className="flex-row items-center mt-1">
                    <Phone size={12} color="#059669" />
                    <Text className="text-xs font-semibold text-emerald-800 ml-1.5">
                      {trip.driver.phone}
                    </Text>
                  </View>
                </View>
              </View>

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
            </View>

            {/* Vehicle row */}
            <View className="flex-row items-center justify-between mt-4 pt-3 border-t border-gray-100">
              <View className="flex-row items-center">
                <Car size={15} color="#4b5563" />
                <Text className="text-xs font-semibold text-gray-800 ml-2">
                  {[trip.driver.vehicleName, trip.driver.vehicleColor].filter(Boolean).join(' · ')}
                </Text>
              </View>

              <View className="bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                <Text className="text-xs font-mono font-bold text-emerald-800">
                  {trip.driver.vehiclePlate}
                </Text>
              </View>
            </View>
          </View>

          {/* ── Card 2: Pickup & Dropoff among the driver's stops ── */}
          <StopSelectorCard
            pickup={fare.pickup}
            dropoff={fare.dropoff}
            pickupOptions={fare.pickupOptions}
            dropoffOptions={fare.dropoffOptions}
            onSelectPickup={fare.selectPickup}
            onSelectDropoff={fare.selectDropoff}
          />

          {/* ── Card 3: Seats & Pricing ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-3">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-sm font-bold text-gray-900">Số chỗ bạn cần</Text>
              <Text className="text-xs text-gray-400">Tối đa {maxSeats} chỗ</Text>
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
                <Text className="text-xs text-gray-500">Cự ly chặng đón - trả:</Text>
                <Text className="text-xs font-bold text-gray-800">{formatKm(fare.distanceKm)}</Text>
              </View>

              <View className="flex-row justify-between py-1">
                <Text className="text-xs text-gray-500">Đơn giá cấu hình:</Text>
                <Text className="text-xs font-bold text-emerald-700">
                  {formatVnd(fare.ratePerKm)}/km
                </Text>
              </View>

              <View className="flex-row justify-between py-1">
                <Text className="text-xs text-gray-500">Đơn giá mỗi ghế:</Text>
                <Text className="text-xs font-bold text-gray-800">
                  {formatVnd(fare.pricePerSeat)}
                </Text>
              </View>

              {fare.estimate && (
                <View className="flex-row justify-between py-1">
                  <Text className="text-xs text-gray-400">Giá dự kiến lúc tìm:</Text>
                  <Text className="text-xs text-gray-400">{formatFareRange(fare.estimate)}</Text>
                </View>
              )}

              <View className="h-[1px] bg-gray-100 my-2" />

              <View className="flex-row justify-between items-center py-1">
                <Text className="text-sm font-bold text-gray-900">Tổng cộng ({seats} ghế):</Text>
                <Text className="text-base font-bold text-emerald-700">{totalLabel}</Text>
              </View>
            </View>
          </View>

          {/* ── Card 4: Note to Driver ── */}
          <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-4">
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
        </View>
      </ScrollView>

      {/* ── Bottom Sticky Bar (Image 3) ── */}
      <View className="bg-white px-5 py-3.5 border-t border-gray-100 shadow-lg flex-row items-center justify-between">
        <View>
          <Text className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
            Tổng cộng ({seats} chỗ)
          </Text>
          <Text className="text-xl font-bold text-gray-900 mt-0.5">{totalLabel}</Text>
        </View>

        <TouchableOpacity
          onPress={handleSubmitBooking}
          activeOpacity={0.8}
          className="bg-emerald-600 py-3.5 px-6 rounded-2xl flex-row items-center shadow-md shadow-emerald-600/20"
        >
          <Text className="text-white font-bold text-sm mr-2">Gửi yêu cầu đặt chỗ</Text>
          <ArrowRight size={16} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
