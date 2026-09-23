import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import {
  MapPin,
  Shield,
  ShieldAlert,
  Car,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react-native';
import { ME_QUERY, MeQueryResult } from '@/graphql/queries/user.queries';

export default function PublishScreen() {
  const router = useRouter();
  const { data, loading, refetch } = useQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'network-only',
  });

  const user = data?.me;
  const isDriverApproved = user?.isDriverApproved === true;

  if (loading && !user) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#10b981" />
        <Text className="text-xs text-gray-500 mt-2">Đang kiểm tra quyền tài xế...</Text>
      </SafeAreaView>
    );
  }

  // ── Soft-Gate: Tài xế chưa được phê duyệt KYC / Xe ──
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

          {/* Gate Card */}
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

            {/* Checklist items */}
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

            {/* Action Buttons */}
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

          {/* Info footer */}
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

  // ── Approved Driver Flow: Giao diện đăng chuyến đi ──
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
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

        {/* Informational Banner */}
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

        {/* Route Steps Preview */}
        <View className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm mb-6">
          <Text className="text-sm font-bold text-gray-800 mb-4">
            Thiết lập lộ trình & Điểm đón/trả
          </Text>

          <View className="flex-row items-center mb-4">
            <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center mr-3">
              <MapPin size={16} color="#10b981" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-400 font-semibold">Điểm xuất phát</Text>
              <Text className="text-sm font-medium text-gray-700">Chọn địa chỉ xuất phát...</Text>
            </View>
          </View>

          <View className="w-[1px] h-4 bg-gray-200 ml-4 mb-2" />

          <View className="flex-row items-center mb-4">
            <View className="w-8 h-8 rounded-full bg-red-100 items-center justify-center mr-3">
              <MapPin size={16} color="#ef4444" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-gray-400 font-semibold">Điểm đến</Text>
              <Text className="text-sm font-medium text-gray-700">Chọn địa chỉ điểm đến...</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity className="bg-emerald-500 py-4 rounded-xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600 mb-10">
          <Text className="text-white font-bold text-base">Bắt đầu tạo chuyến</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
