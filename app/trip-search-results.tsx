import React, { useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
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
  Wallet,
} from 'lucide-react-native';
import { RouteMap } from '@/components/map/route-map';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { AddressAutocomplete } from '@/components/map/address-autocomplete';
import { MOCK_TRIPS } from '@/mocks/trip-mock-data';
import { TripSearchResult } from '@/types/trip';
import { useTripSearchStore } from '@/stores/use-search-store';
import { MapLocation } from '@/constants/map-locations';
import { useFareEstimate } from '@/hooks/use-fare-estimate';
import { formatFareRange } from '@/lib/cost-estimate';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export default function TripSearchResultsScreen() {
  const router = useRouter();
  const { origin, destination, setOrigin, setDestination, swapLocations } = useTripSearchStore();
  const [selectedFilter, setSelectedFilter] = useState<'best' | 'closest' | 'soonest'>('best');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [mapPickerTarget, setMapPickerTarget] = useState<'origin' | 'destination' | null>(null);
  // One system-wide estimate for the whole list — per-driver fares are only
  // calculated when a trip's detail is opened.
  const fareEstimate = useFareEstimate();

  const sheetRef = useRef<BottomSheet>(null);
  // Peek (just the filter row), half (default — map + a few results), and
  // near-full (mostly list, map barely peeking) snap positions.
  const snapPoints = useMemo(() => ['14%', '50%', '90%'], []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectTrip = (trip: TripSearchResult) => {
    router.push({ pathname: '/(tabs)/trip-detail', params: { tripId: trip.id } });
  };

  return (
    <View className="flex-1 bg-white">
      {/* ── Full-screen map background — revealed as the sheet below is dragged down ── */}
      <RouteMap
        height={SCREEN_HEIGHT}
        origin={origin}
        destination={destination}
        showDetailTags={false}
        interactive
      />

      {/* ── Top overlay: back button + editable origin/destination search ── */}
      <SafeAreaView edges={['top']} className="absolute top-0 left-0 right-0">
        <View className="px-4 py-2">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-white items-center justify-center shadow-md active:bg-gray-50"
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
          >
            <ChevronLeft size={22} color="#1f2937" />
          </TouchableOpacity>
        </View>

        <View className="mx-4 bg-white rounded-2xl p-3 border border-gray-200 shadow-md flex-row items-center">
          <View className="items-center mr-2.5 pt-1">
            <View className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <View className="w-0.5 h-7 bg-gray-200 my-1" />
            <View className="w-2.5 h-2.5 rounded-sm bg-orange-500" />
          </View>

          <View className="flex-1">
            <View className="pb-2 border-b border-gray-100">
              <AddressAutocomplete
                label="Điểm đón"
                value={origin}
                placeholder="Nhập điểm đón"
                pinColor="#2563eb"
                onSelect={setOrigin}
                onOpenMapPicker={() => setMapPickerTarget('origin')}
              />
            </View>
            <View className="pt-2">
              <AddressAutocomplete
                label="Điểm đến"
                value={destination}
                placeholder="Nhập điểm đến"
                pinColor="#f97316"
                onSelect={setDestination}
                onOpenMapPicker={() => setMapPickerTarget('destination')}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={swapLocations}
            className="w-9 h-9 rounded-full bg-gray-50 border border-gray-200 items-center justify-center self-center ml-2 active:bg-gray-100"
            accessibilityRole="button"
            accessibilityLabel="Đổi điểm đón và điểm đến"
          >
            <ArrowUpDown size={15} color="#4b5563" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* ── Draggable bottom sheet with trip results — pull down to see the map ── */}
      <BottomSheet
        ref={sheetRef}
        index={1}
        snapPoints={snapPoints}
        handleIndicatorStyle={{ backgroundColor: '#d1d5db', width: 48 }}
        backgroundStyle={{ borderTopLeftRadius: 24, borderTopRightRadius: 24 }}
      >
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
            onPress={() => setSelectedFilter('soonest')}
            className={`px-3 py-1.5 rounded-full ml-2 ${
              selectedFilter === 'soonest'
                ? 'bg-emerald-50 border border-emerald-200'
                : 'bg-gray-100'
            }`}
          >
            <Text
              className={`text-xs ${
                selectedFilter === 'soonest'
                  ? 'text-emerald-800 font-bold'
                  : 'text-gray-700 font-semibold'
              }`}
            >
              🕒 Giờ gần nhất
            </Text>
          </TouchableOpacity>
        </View>

        {/* Results Count Header */}
        <View className="flex-row justify-between items-center px-5 pb-2">
          <Text className="text-xs text-gray-500">
            Tìm thấy <Text className="font-bold text-gray-900">3 chuyến</Text> đi qua lộ trình của
            bạn
          </Text>
          <TouchableOpacity onPress={() => sheetRef.current?.snapToIndex(2)}>
            <Text className="text-xs font-bold text-emerald-700">Xem danh sách đầy đủ ▲</Text>
          </TouchableOpacity>
        </View>

        {/* System fare estimate — shown once for the whole list */}
        {fareEstimate && (
          <View className="mx-5 mb-2 bg-emerald-50 rounded-xl px-3 py-2.5 flex-row items-start">
            <Wallet size={16} color="#059669" style={{ marginTop: 1 }} />
            <View className="flex-1 ml-2">
              <Text className="text-xs text-gray-700">
                Giá dự kiến{' '}
                <Text className="font-bold text-emerald-800">{formatFareRange(fareEstimate)}</Text>
                /người
              </Text>
              <Text className="text-[10px] text-gray-500 mt-0.5">
                Giá chính xác theo điểm đón/trả của từng tài xế, xem trong chi tiết chuyến.
              </Text>
            </View>
          </View>
        )}

        {/* Scrollable Trip Cards */}
        <BottomSheetScrollView
          className="flex-1 px-5 pt-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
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
                    <Text className="text-white text-xs font-bold mr-1">Xem giá & chi tiết</Text>
                    <ChevronRight size={14} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </BottomSheetScrollView>
      </BottomSheet>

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
    </View>
  );
}
