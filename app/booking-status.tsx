import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Check,
  ShieldCheck,
  MessageSquare,
  Zap,
  MoreHorizontal,
} from 'lucide-react-native';

export default function BookingStatusScreen() {
  const router = useRouter();
  const [isApproved, setIsApproved] = useState(false);

  const handleSimulateApproval = () => {
    setIsApproved(true);
    Alert.alert('Thành công', 'Tài xế Quốc Huy đã đồng ý yêu cầu đi chung xe của bạn!');
  };

  const handleCancelBooking = () => {
    Alert.alert('Xác nhận', 'Bạn có chắc chắn muốn hủy yêu cầu đặt chỗ này không?', [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Hủy yêu cầu',
        style: 'destructive',
        onPress: () => router.replace('/(tabs)'),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      {/* ── Top Bar ── */}
      <View className="px-4 py-2.5 flex-row items-center border-b border-gray-100 bg-white">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center mr-3 active:bg-gray-100"
        >
          <ChevronLeft size={22} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-base font-bold text-gray-900">Yêu cầu đặt chỗ</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4 pb-6" showsVerticalScrollIndicator={false}>
        {/* ── Hero Status Card (Image 4) ── */}
        <View className="bg-white rounded-3xl p-6 items-center border border-gray-100 shadow-sm mb-3">
          {/* Avatar with pending bubble indicator */}
          <View className="relative mb-3">
            <View className="w-24 h-24 rounded-full bg-emerald-100 items-center justify-center border-4 border-emerald-50">
              <Text className="text-emerald-800 font-bold text-3xl">QH</Text>
            </View>

            <View className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 border border-gray-200 shadow-md">
              <View className="bg-emerald-50 rounded-full px-1.5 py-0.5">
                <MoreHorizontal size={14} color="#059669" />
              </View>
            </View>
          </View>

          {/* Status Badge */}
          <View
            className={`px-3 py-1 rounded-full flex-row items-center ${
              isApproved ? 'bg-emerald-50' : 'bg-orange-50'
            }`}
          >
            <View
              className={`w-2 h-2 rounded-full mr-1.5 ${
                isApproved ? 'bg-emerald-600' : 'bg-orange-500'
              }`}
            />
            <Text
              className={`text-xs font-bold ${isApproved ? 'text-emerald-700' : 'text-orange-700'}`}
            >
              {isApproved ? 'Đã phê duyệt' : 'Đã gửi yêu cầu'}
            </Text>
          </View>

          {/* Heading with prominent font */}
          <Text className="text-xl font-bold text-gray-900 text-center mt-3 px-2">
            {isApproved
              ? 'Quốc Huy đã đồng ý yêu cầu của bạn!'
              : 'Đang chờ Quốc Huy duyệt yêu cầu của bạn'}
          </Text>

          {/* Subtitle */}
          <Text className="text-xs text-gray-500 text-center mt-2 px-3 leading-5">
            {isApproved
              ? 'Chuyến đi của bạn đã được xác nhận. Vui lòng có mặt đúng giờ tại điểm đón ĐH FPT lúc 07:00.'
              : 'Tài xế thường phản hồi trong vòng 3–5 phút. Bạn sẽ nhận thông báo ngay khi có kết quả.'}
          </Text>
        </View>

        {/* ── Stepper Card (Image 4) ── */}
        <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3">
          <View className="flex-row items-center justify-between px-2">
            {/* Step 1: Gửi yêu cầu */}
            <View className="items-center">
              <View className="w-8 h-8 rounded-full bg-emerald-600 items-center justify-center shadow-sm">
                <Check size={16} color="#ffffff" strokeWidth={3} />
              </View>
              <Text className="text-xs font-bold text-gray-900 mt-2">Gửi yêu cầu</Text>
              <Text className="text-[10px] text-gray-400 mt-0.5">07:12</Text>
            </View>

            {/* Line 1 */}
            <View
              className={`flex-1 h-[2px] mx-2 -mt-6 ${
                isApproved ? 'bg-emerald-500' : 'bg-orange-400'
              }`}
            />

            {/* Step 2: Tài xế duyệt */}
            <View className="items-center">
              <View
                className={`w-8 h-8 rounded-full items-center justify-center ${
                  isApproved ? 'bg-emerald-600' : 'bg-white border-2 border-orange-500'
                }`}
              >
                {isApproved ? (
                  <Check size={16} color="#ffffff" strokeWidth={3} />
                ) : (
                  <Text className="text-orange-600 font-bold text-xs">2</Text>
                )}
              </View>
              <Text
                className={`text-xs font-bold mt-2 ${
                  isApproved ? 'text-gray-900' : 'text-orange-600'
                }`}
              >
                Tài xế duyệt
              </Text>
              <Text
                className={`text-[10px] mt-0.5 ${
                  isApproved ? 'text-emerald-600 font-semibold' : 'text-orange-500'
                }`}
              >
                {isApproved ? 'Đã duyệt' : 'Đang chờ...'}
              </Text>
            </View>

            {/* Line 2 */}
            <View
              className={`flex-1 h-[2px] mx-2 -mt-6 ${
                isApproved ? 'bg-emerald-500' : 'bg-gray-200'
              }`}
            />

            {/* Step 3: Xác nhận */}
            <View className="items-center">
              <View
                className={`w-8 h-8 rounded-full items-center justify-center ${
                  isApproved ? 'bg-emerald-600' : 'bg-gray-100'
                }`}
              >
                {isApproved ? (
                  <Check size={16} color="#ffffff" strokeWidth={3} />
                ) : (
                  <Text className="text-gray-400 font-bold text-xs">3</Text>
                )}
              </View>
              <Text
                className={`text-xs mt-2 ${
                  isApproved ? 'font-bold text-gray-900' : 'font-semibold text-gray-400'
                }`}
              >
                Xác nhận
              </Text>
              <Text className="text-[10px] text-gray-400 mt-0.5">Khởi hành 07:00</Text>
            </View>
          </View>
        </View>

        {/* ── Driver Mini Card (Image 4) ── */}
        <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3 flex-row items-center justify-between">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-12 h-12 rounded-full bg-emerald-100 items-center justify-center mr-3">
              <Text className="text-emerald-800 font-bold text-base">QH</Text>
            </View>

            <View className="flex-1">
              <View className="flex-row items-center">
                <Text className="text-lg font-bold text-gray-900 mr-1.5">Quốc Huy</Text>
                <ShieldCheck size={15} color="#059669" />
              </View>
              <Text className="text-xs text-gray-500 mt-0.5">★ 4.8 · Honda City</Text>
            </View>
          </View>

          <TouchableOpacity className="bg-emerald-50 px-3.5 py-2 rounded-xl flex-row items-center border border-emerald-100 active:bg-emerald-100">
            <MessageSquare size={14} color="#059669" />
            <Text className="text-xs font-bold text-emerald-800 ml-1.5">Nhắn tin</Text>
          </TouchableOpacity>
        </View>

        {/* ── Demo Simulation Card (Image 4) ── */}
        <View className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex-row items-center justify-between shadow-sm mb-4">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center mr-2.5">
              <Zap size={16} color="#059669" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-emerald-900">
                Demo: Giả lập tài xế phê duyệt ngay
              </Text>
              <Text className="text-[10px] text-emerald-700 mt-0.5">
                Xem phản hồi giao diện khi được duyệt
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSimulateApproval}
            disabled={isApproved}
            className={`px-3 py-2 rounded-xl ${
              isApproved ? 'bg-gray-300' : 'bg-emerald-600 active:bg-emerald-700'
            }`}
          >
            <Text className="text-white text-xs font-bold">
              {isApproved ? 'Đã duyệt' : 'Duyệt ngay'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Bottom Action Buttons (Image 4) ── */}
      <View className="bg-white px-4 py-3.5 border-t border-gray-100 flex-row items-center">
        <TouchableOpacity
          onPress={handleCancelBooking}
          className="flex-1 bg-white border border-gray-200 py-3.5 rounded-2xl items-center justify-center mr-2 active:bg-gray-50"
        >
          <Text className="text-red-600 font-bold text-sm">Hủy yêu cầu</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          className="flex-1 bg-emerald-600 py-3.5 rounded-2xl items-center justify-center ml-2 active:bg-emerald-700 shadow-md shadow-emerald-600/20"
        >
          <Text className="text-white font-bold text-sm">Về trang chủ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
