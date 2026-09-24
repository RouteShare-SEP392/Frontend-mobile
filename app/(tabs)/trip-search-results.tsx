import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  ArrowUpDown,
  Star,
  Car,
  Heart,
  BadgeCheck,
  MapPin,
  Clock,
  TrendingUp,
  ChevronRight,
} from 'lucide-react-native';
import { RouteMap } from '@/components/map/route-map';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { MOCK_TRIPS } from '@/mocks/trip-mock-data';
import { TripSearchResult } from '@/types/trip';
import { useTripSearchStore } from '@/stores/use-search-store';
import { MapLocation } from '@/constants/map-locations';

export default function TripSearchResultsScreen() {
  const router = useRouter();
  const { origin, destination, setOrigin, setDestination, swapLocations } = useTripSearchStore();
  const [selectedFilter, setSelectedFilter] = useState<'best' | 'closest' | 'cheapest'>('best');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [mapPickerTarget, setMapPickerTarget] = useState<'origin' | 'destination' | null>(null);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectTrip = (trip: TripSearchResult) => {
    router.push('/(tabs)/trip-detail');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* ── Top Bar ── */}
      <View className="px-4 py-2 flex-row items-center justify-between border-b border-gray-100 bg-white z-10">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center active:bg-gray-100"
        >
          <ChevronLeft size={22} color="#1f2937" />
        </TouchableOpacity>

        <TouchableOpacity className="py-1 px-2" onPress={() => setMapPickerTarget('origin')}>
          <Text className="text-emerald-700 font-bold text-xs">Chọn từ bản đồ</Text>
        </TouchableOpacity>
      </View>

      {/* ── Route Search Pill (Image 2) ── */}
      <View className="mx-4 my-2.5 bg-white rounded-2xl p-3 border border-gray-200 shadow-sm flex-row items-center z-10">
        <View className="flex-1">
          <View className="flex-row items-center">
            <View className="w-2.5 h-2.5 rounded-full bg-blue-600 mr-2.5" />
            <Text className="text-xs font-bold text-gray-900" numberOfLines={1}>
              {origin.label}
            </Text>
          </View>

          <View className="h-[1px] bg-gray-100 my-2 ml-5" />

          <View className="flex-row items-center">
            <View className="w-2.5 h-2.5 rounded-sm bg-orange-500 mr-2.5" />
            <Text className="text-xs font-bold text-gray-900" numberOfLines={1}>
              {destination.label}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={swapLocations}
          className="w-9 h-9 rounded-full bg-gray-50 border border-gray-200 items-center justify-center ml-2"
        >
          <ArrowUpDown size={15} color="#4b5563" />
        </TouchableOpacity>
      </View>

      {/* ── Upper Map Area ── */}
      <View className="w-full">
        <RouteMap
          height={280}
          origin={origin}
          destination={destination}
          showDetailTags={false}
          interactive
        />
      </View>

      {/* ── Bottom Sheet List of Trips (Image 2) ── */}
      <View className="flex-1 bg-white rounded-t-3xl -mt-5 pt-3 border-t border-gray-100 shadow-xl">
        {/* Drag handle */}
        <View className="w-12 h-1 bg-gray-300 rounded-full self-center mb-3" />

        {/* Filter Pills */}
        <View className="flex-row px-5 pb-3">
          <TouchableOpacity
            onPress={() => setSelectedFilter('best')}
            className={`px-3 py-1.5 rounded-full flex-row items-center ${
              selectedFilter === 'best' ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-100'
            }`}
          >
            <Text
              className={`text-xs ${
                selectedFilter === 'best'
                  ? 'text-emerald-800 font-bold'
                  : 'text-gray-700 font-semibold'
              }`}
            >
              ✨ Phù hợp nhất
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setSelectedFilter('closest')}
            className={`px-3 py-1.5 rounded-full ml-2 ${
              selectedFilter === 'closest'
                ? 'bg-emerald-50 border border-emerald-200'
                : 'bg-gray-100'
            }`}
          >
            <Text
              className={`text-xs ${
                selectedFilter === 'closest'
                  ? 'text-emerald-800 font-bold'
                  : 'text-gray-700 font-semibold'
              }`}
            >
              📍 Gần điểm đón
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setSelectedFilter('cheapest')}
            className={`px-3 py-1.5 rounded-full ml-2 ${
              selectedFilter === 'cheapest'
                ? 'bg-emerald-50 border border-emerald-200'
                : 'bg-gray-100'
            }`}
          >
            <Text
              className={`text-xs ${
                selectedFilter === 'cheapest'
                  ? 'text-emerald-800 font-bold'
                  : 'text-gray-700 font-semibold'
              }`}
            >
              Giá thấp
            </Text>
          </TouchableOpacity>
        </View>

        {/* Results Count Header */}
        <View className="flex-row justify-between items-center px-5 pb-2">
          <Text className="text-xs text-gray-500">
            Tìm thấy <Text className="font-bold text-gray-900">3 chuyến</Text> đi qua lộ trình của
            bạn
          </Text>
          <TouchableOpacity>
            <Text className="text-xs font-bold text-emerald-700">Xem danh sách đầy đủ ▲</Text>
          </TouchableOpacity>
        </View>

        {/* Scrollable Trip Cards */}
        <ScrollView className="flex-1 px-5 pt-1 pb-6" showsVerticalScrollIndicator={false}>
          {MOCK_TRIPS.map((trip) => {
            const isFav = Boolean(favorites[trip.id]);
            return (
              <View
                key={trip.id}
                className="bg-white rounded-2xl p-4 mb-3.5 border border-gray-200 shadow-sm"
              >
                {/* Driver Top Row */}
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <View className="w-12 h-12 rounded-full bg-emerald-100 items-center justify-center mr-3">
                      <Text className="text-emerald-800 font-bold text-base">
                        {trip.driver.initials}
                      </Text>
                    </View>

                    <View className="flex-1">
                      <View className="flex-row items-center flex-wrap">
                        <Text className="font-bold text-lg text-gray-900 mr-1.5">
                          {trip.driver.name}
                        </Text>
                        <BadgeCheck size={16} color="#2563eb" fill="#bfdbfe" />
                        {trip.isBestMatch && (
                          <View className="bg-emerald-50 px-2 py-0.5 rounded-full ml-2">
                            <Text className="text-[10px] font-bold text-emerald-700">
                              Phù hợp nhất
                            </Text>
                          </View>
                        )}
                      </View>

                      <View className="flex-row items-center mt-0.5">
                        <Star size={12} color="#f59e0b" fill="#f59e0b" />
                        <Text className="text-xs font-bold text-gray-800 ml-1">
                          {trip.driver.rating}
                        </Text>
                        <Text className="text-xs text-gray-400 ml-0.5">
                          ({trip.driver.reviewCount} đánh giá)
                        </Text>
                      </View>

                      <View className="flex-row items-center mt-1">
                        <Car size={13} color="#6b7280" />
                        <Text className="text-xs text-gray-500 ml-1.5">
                          {trip.driver.vehicleName} ·{' '}
                          <Text className="text-emerald-700 font-semibold">
                            Còn {trip.availableSeats} chỗ trống
                          </Text>
                        </Text>
                      </View>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => toggleFavorite(trip.id)}
                    className="p-1.5 self-start"
                  >
                    <Heart
                      size={20}
                      color={isFav ? '#ef4444' : '#9ca3af'}
                      fill={isFav ? '#ef4444' : 'none'}
                    />
                  </TouchableOpacity>
                </View>

                {/* Metrics Box */}
                <View className="bg-gray-50 rounded-xl p-3 mt-3 flex-row items-center justify-between">
                  {/* Khởi hành */}
                  <View>
                    <View className="flex-row items-center">
                      <Clock size={12} color="#059669" />
                      <Text className="text-[10px] text-gray-400 font-semibold ml-1">
                        Khởi hành
                      </Text>
                    </View>
                    <Text className="text-sm font-bold text-gray-900 mt-0.5">
                      {trip.departureTime}
                    </Text>
                    <Text className="text-[10px] text-gray-400">({trip.timeFlexibility})</Text>
                  </View>

                  {/* Độ lệch tuyến */}
                  <View>
                    <View className="flex-row items-center">
                      <TrendingUp size={12} color="#059669" />
                      <Text className="text-[10px] text-gray-400 font-semibold ml-1">
                        Độ lệch tuyến
                      </Text>
                    </View>
                    <Text className="text-sm font-bold text-gray-900 mt-0.5">
                      {trip.routeDeviation}
                    </Text>
                    <Text className="text-[10px] text-gray-400">(so với tuyến bạn)</Text>
                  </View>

                  {/* Giá / người */}
                  <View className="items-end">
                    <Text className="text-base font-bold text-emerald-700">
                      {trip.pricePerSeat.toLocaleString('vi-VN')} đ
                    </Text>
                    <Text className="text-[10px] text-gray-400">/người</Text>
                  </View>
                </View>

                {/* Pickup point & Action button row */}
                <View className="flex-row items-center justify-between mt-3 pt-2">
                  <View className="flex-row items-center flex-1 mr-2">
                    <MapPin size={14} color="#059669" />
                    <Text className="text-xs text-gray-600 ml-1.5" numberOfLines={1}>
                      Điểm đón: <Text className="font-bold text-gray-800">{trip.pickupPoint}</Text>
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleSelectTrip(trip)}
                    activeOpacity={0.8}
                    className="bg-emerald-600 px-3.5 py-2 rounded-xl flex-row items-center shadow-sm"
                  >
                    <Text className="text-white text-xs font-bold mr-1">Xem chi tiết chuyến</Text>
                    <ChevronRight size={14} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
      <MapPickerModal
        visible={mapPickerTarget !== null}
        title={mapPickerTarget === 'origin' ? 'Chọn điểm đón' : 'Chọn điểm đến'}
        initialLocation={mapPickerTarget === 'origin' ? origin : destination}
        onClose={() => setMapPickerTarget(null)}
        onConfirm={(loc: MapLocation) => {
          if (mapPickerTarget === 'origin') setOrigin(loc);
          if (mapPickerTarget === 'destination') setDestination(loc);
          setMapPickerTarget(null);
        }}
      />
    </SafeAreaView>
  );
}
