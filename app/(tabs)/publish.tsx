import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlusCircle, MapPin, Calendar, Clock, DollarSign, Shield } from 'lucide-react-native';

export default function PublishScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-6 pt-6">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900">
            Đăng chuyến đi
          </Text>
          <Text className="text-xs text-gray-500 mt-1">
            Dành cho tài xế có lộ trình đi sẵn và còn chỗ trống
          </Text>
        </View>

        {/* Informational Banner */}
        <View className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-6 flex-row items-center">
          <Shield size={24} color="#10b981" />
          <View className="ml-3 flex-1">
            <Text className="text-xs font-bold text-emerald-800">
              Chia sẻ chi phí hợp pháp
            </Text>
            <Text className="text-[11px] text-emerald-700 mt-0.5">
              RouteShare chỉ tính chi phí san sẻ thực tế (xăng, phí cầu đường), không phải dịch vụ vận tải taxi thương mại.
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

        <TouchableOpacity className="bg-emerald-500 py-4 rounded-xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600">
          <Text className="text-white font-bold text-base">Bắt đầu tạo chuyến</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
