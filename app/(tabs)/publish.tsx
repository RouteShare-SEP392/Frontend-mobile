import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import {
  Shield,
  ShieldAlert,
  Car,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  ArrowUpDown,
} from 'lucide-react-native';

import { AddressAutocomplete } from '@/components/map/address-autocomplete';
import { MapPickerModal } from '@/components/map/map-picker-modal';
import { RouteMap } from '@/components/map/route-map';
import { FPT_HCMC, BEN_THANH_MARKET, MapLocation } from '@/constants/map-locations';
import { ME_QUERY, MeQueryResult } from '@/graphql/queries/user.queries';

export default function PublishScreen() {
  const router = useRouter();
  const { data, loading } = useQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'network-only',
  });

  const [origin, setOrigin] = useState<MapLocation>(FPT_HCMC);
  const [destination, setDestination] = useState<MapLocation>(BEN_THANH_MARKET);
  const [mapPickerTarget, setMapPickerTarget] = useState<'origin' | 'destination' | null>(null);

  const user = data?.me;
  const isDriverApproved = user?.isDriverApproved === true;

  const swapLocations = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleMapPickerConfirm = (location: MapLocation) => {
    if (mapPickerTarget === 'origin') setOrigin(location);
    if (mapPickerTarget === 'destination') setDestination(location);
    setMapPickerTarget(null);
  };

  if (loading && !user) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#10b981" />
        <Text className="text-xs text-gray-500 mt-2">Đang kiểm tra quyền tài xế...</Text>
      </SafeAreaView>
    );
  }

  if (!isDriverApproved) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
          <View className="mb-5">
            <Text className="text-2xl font-bold text-gray-900">Đăng chuyến đi</Text>
            <Text className="text-xs text-gray-500 mt-1">
              Dành cho tài xế có lộ trình đi sẵn và còn ghế trống
            </Text>
          </View>

          <View className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm items-center mb-6">
            <View className="w-16 h-16 rounded-full bg-amber-50 items-center justify-center mb-4 border-2 border-amber-100">
              <ShieldAlert size={32} color="#d97706" />
            </View>

            <Text className="text-lg font-bold text-gray-900 text-center">
              Kích hoạt tài khoản Tài xế
            </Text>

            <Text className="text-xs text-gray-600 text-center mt-2 mb-6 leading-5">
              Để bảo vệ an toàn cho cả hai bên và tuân thủ quy chuẩn san sẻ chi phí, RouteShare yêu
              cầu tài xế hoàn tất xác thực CCCD, Giấy phép lái xe và Phương tiện kèm cà-vẹt trước
              khi đăng chuyến đi.
            </Text>

            <View className="w-full bg-gray-50 rounded-2xl p-4 mb-6 space-y-3">
              <TouchableOpacity
                onPress={() => router.push('/driver-profile')}
                className="flex-row items-center justify-between py-2 border-b border-gray-200"
              >
                <View className="flex-row items-center flex-1">
                  <ShieldCheck size={18} color="#10b981" />
                  <View className="ml-2.5 flex-1">
                    <Text className="text-xs font-bold text-gray-800">1. Hồ sơ CCCD & GPLX</Text>
                    <Text className="text-[11px] text-gray-400">
                      Tải ảnh 2 mặt & thông tin bằng lái
                    </Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/vehicles')}
                className="flex-row items-center justify-between py-2"
              >
                <View className="flex-row items-center flex-1">
                  <Car size={18} color="#3b82f6" />
                  <View className="ml-2.5 flex-1">
                    <Text className="text-xs font-bold text-gray-800">2. Phương tiện & Cà-vẹt</Text>
                    <Text className="text-[11px] text-gray-400">
                      Đăng ký thông tin xe và giấy lưu hành
                    </Text>
                  </View>
                </View>
                <ChevronRight size={16} color="#9ca3af" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/driver-profile')}
              className="w-full bg-emerald-500 py-3.5 rounded-xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600 mb-3"
            >
              <Text className="text-white font-bold text-sm">Hoàn tất Hồ sơ & KYC</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/vehicles')}
              className="w-full bg-gray-100 py-3.5 rounded-xl items-center justify-center active:bg-gray-200"
            >
              <Text className="text-gray-700 font-semibold text-sm">Quản lý phương tiện</Text>
            </TouchableOpacity>
          </View>

          <View className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-8 flex-row items-start">
            <Sparkles size={20} color="#059669" className="mt-0.5" />
            <View className="ml-3 flex-1">
              <Text className="text-xs font-bold text-emerald-800">Xét duyệt nhanh chóng</Text>
              <Text className="text-[11px] text-emerald-700 mt-0.5 leading-4">
                Đội ngũ kiểm duyệt RouteShare hỗ trợ xác minh thông tin trong vòng vài giờ làm việc.
                Bạn sẽ nhận được thông báo ngay khi hồ sơ được duyệt.
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-6 pt-6" keyboardShouldPersistTaps="handled">
        <View className="mb-6 flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900">Đăng chuyến đi</Text>
            <Text className="text-xs text-gray-500 mt-1">
              Dành cho tài xế có lộ trình đi sẵn và còn chỗ trống
            </Text>
          </View>
          <View className="bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex-row items-center">
            <ShieldCheck size={14} color="#059669" />
            <Text className="text-[11px] font-bold text-emerald-700 ml-1">Tài xế đã duyệt</Text>
          </View>
        </View>

        <View className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-6 flex-row items-center">
          <Shield size={24} color="#10b981" />
          <View className="ml-3 flex-1">
            <Text className="text-xs font-bold text-emerald-800">Chia sẻ chi phí hợp pháp</Text>
            <Text className="text-[11px] text-emerald-700 mt-0.5">
              RouteShare chỉ tính chi phí san sẻ thực tế (xăng, phí cầu đường), không phải dịch vụ
              vận tải taxi thương mại.
            </Text>
          </View>
        </View>

        <View className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-4">
          <Text className="text-sm font-bold text-gray-800 mb-4">
            Thiết lập lộ trình & Điểm đón/trả
          </Text>

          <View className="flex-row items-start">
            <View className="items-center mr-3 pt-1">
              <View className="w-3 h-3 rounded-full bg-emerald-600" />
              <View className="w-0.5 h-12 bg-gray-200 my-1" />
              <View className="w-3 h-3 rounded-sm bg-orange-500" />
            </View>

            <View className="flex-1">
              <View className="pb-3 border-b border-gray-100">
                <AddressAutocomplete
                  label="Điểm xuất phát"
                  value={origin}
                  placeholder="Nhập địa chỉ xuất phát..."
                  pinColor="#059669"
                  onSelect={setOrigin}
                  onOpenMapPicker={() => setMapPickerTarget('origin')}
                />
              </View>

              <View className="pt-3">
                <AddressAutocomplete
                  label="Điểm đến"
                  value={destination}
                  placeholder="Nhập địa chỉ điểm đến..."
                  pinColor="#f97316"
                  onSelect={setDestination}
                  onOpenMapPicker={() => setMapPickerTarget('destination')}
                />
              </View>
            </View>

            <TouchableOpacity
              onPress={swapLocations}
              className="w-9 h-9 rounded-full bg-gray-50 border border-gray-200 items-center justify-center self-center ml-2 active:bg-gray-100"
            >
              <ArrowUpDown size={15} color="#4b5563" />
            </TouchableOpacity>
          </View>
        </View>

        <View className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm mb-6">
          <RouteMap
            height={220}
            origin={origin}
            destination={destination}
            showDetailTags
            interactive
          />
        </View>

        <TouchableOpacity className="bg-emerald-500 py-4 rounded-xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600 mb-8">
          <Text className="text-white font-bold text-base">Bắt đầu tạo chuyến</Text>
        </TouchableOpacity>
      </ScrollView>

      <MapPickerModal
        visible={mapPickerTarget === 'origin'}
        title="Chọn điểm xuất phát"
        initialLocation={origin}
        onClose={() => setMapPickerTarget(null)}
        onConfirm={handleMapPickerConfirm}
      />
      <MapPickerModal
        visible={mapPickerTarget === 'destination'}
        title="Chọn điểm đến"
        initialLocation={destination}
        onClose={() => setMapPickerTarget(null)}
        onConfirm={handleMapPickerConfirm}
      />
    </SafeAreaView>
  );
}
