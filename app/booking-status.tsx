import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ChevronLeft,
  Check,
  ShieldCheck,
  MessageSquare,
  Zap,
  MoreHorizontal,
  Clock,
  User,
} from 'lucide-react-native';

import { formatTime } from '@/lib/format-date';
import { colors } from '@/theme/colors';

export default function BookingStatusScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    tripId?: string;
    tripCode?: string;
    driverName?: string;
    driverInitials?: string;
    driverRating?: string;
    driverPhone?: string;
    vehicleName?: string;
    vehiclePlate?: string;
    vehicleColor?: string;
    pickupLabel?: string;
    dropoffLabel?: string;
    departureLabel?: string;
    seats?: string;
    totalPrice?: string;
    message?: string;
  }>();

  const [isApproved, setIsApproved] = useState(false);

  // Dynamic values with sensible defaults
  const driverName = params.driverName || 'Lê Hoàng Nam';
  const driverInitials = params.driverInitials || 'LN';
  const driverRating = params.driverRating || '4.95';
  const driverPhone = params.driverPhone || '0988889999';
  const vehicleName = params.vehicleName || 'VinFast VF8';
  const vehiclePlate = params.vehiclePlate || '51K-999.88';
  const vehicleColor = params.vehicleColor || 'Xanh dương';
  const pickupLabel = params.pickupLabel || 'ĐH FPT TP.HCM (Cổng chính)';
  const dropoffLabel = params.dropoffLabel || 'Chợ Bến Thành, Q.1 (Cửa Nam)';
  const departureLabel = params.departureLabel || '02:20';
  const seats = params.seats || '1';
  const totalPrice = params.totalPrice || '72.000 đ';
  const message = params.message || '';
  const tripCode = params.tripCode || '#RS-33B0';

  const currentTime = useMemo(() => formatTime(new Date()), []);

  const handleSimulateApproval = () => {
    setIsApproved(true);
    Alert.alert('Thành công', `Tài xế ${driverName} đã đồng ý yêu cầu đi chung xe của bạn!`);
  };

  const handleCancelBooking = () => {
    Alert.alert('Xác nhận', 'Bạn có chắc chắn muốn hủy yêu cầu đặt chỗ này không?', [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Hủy yêu cầu',
        style: 'destructive',
        onPress: () => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/(tabs)');
          }
        },
      },
    ]);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      {/* ── Top Bar ── */}
      <View className="px-4 py-2.5 flex-row items-center justify-between border-b border-gray-100 bg-white shadow-sm">
        <View className="flex-row items-center flex-1">
          <TouchableOpacity
            onPress={handleBack}
            className="w-10 h-10 rounded-full bg-canvas items-center justify-center mr-3 active:bg-gray-100"
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
          >
            <ChevronLeft size={22} color={colors.textStrong} />
          </TouchableOpacity>
          <View>
            <Text className="text-base font-bold text-ink">Yêu cầu đặt chỗ</Text>
            <Text className="text-[11px] text-muted">{tripCode}</Text>
          </View>
        </View>

        <View className={`px-2.5 py-1 rounded-full ${isApproved ? 'bg-brand-50' : 'bg-orange-50'}`}>
          <Text
            className={`text-[10px] font-bold ${isApproved ? 'text-brand-700' : 'text-orange-600'}`}
          >
            {isApproved ? 'Đã duyệt' : 'Chờ phản hồi'}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-4 pb-6" showsVerticalScrollIndicator={false}>
        {/* ── Hero Status Card ── */}
        <View className="bg-white rounded-3xl p-6 items-center border border-gray-100 shadow-sm mb-3">
          {/* Avatar with status indicator */}
          <View className="relative mb-3">
            <View className="w-24 h-24 rounded-full bg-brand-50 items-center justify-center border-4 border-brand-100 shadow-sm">
              <Text className="text-brand-900 font-bold text-3xl">{driverInitials}</Text>
            </View>

            <View className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 border border-gray-200 shadow-md">
              <View
                className={`rounded-full px-1.5 py-0.5 ${isApproved ? 'bg-brand-100' : 'bg-orange-100'}`}
              >
                {isApproved ? (
                  <Check size={14} color={colors.primary} strokeWidth={3} />
                ) : (
                  <MoreHorizontal size={14} color="#ea580c" />
                )}
              </View>
            </View>
          </View>

          {/* Status Badge */}
          <View
            className={`px-3 py-1 rounded-full flex-row items-center ${
              isApproved ? 'bg-brand-50' : 'bg-orange-50'
            }`}
          >
            <View
              className={`w-2 h-2 rounded-full mr-1.5 ${
                isApproved ? 'bg-brand-700' : 'bg-orange-500'
              }`}
            />
            <Text
              className={`text-xs font-bold ${isApproved ? 'text-brand-700' : 'text-orange-700'}`}
            >
              {isApproved ? 'Đã phê duyệt' : 'Đã gửi yêu cầu'}
            </Text>
          </View>

          {/* Heading */}
          <Text className="text-xl font-bold text-ink text-center mt-3 px-2">
            {isApproved
              ? `${driverName} đã đồng ý yêu cầu!`
              : `Đang chờ ${driverName} duyệt yêu cầu`}
          </Text>

          {/* Subtitle */}
          <Text className="text-xs text-muted text-center mt-2 px-3 leading-5">
            {isApproved
              ? `Chuyến đi của bạn đã được xác nhận. Vui lòng có mặt đúng giờ tại điểm đón: ${pickupLabel} lúc ${departureLabel}.`
              : 'Tài xế thường phản hồi trong vòng 3–5 phút. Bạn sẽ nhận thông báo ngay khi có kết quả.'}
          </Text>
        </View>

        {/* ── Stepper Card ── */}
        <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3">
          <View className="flex-row items-center justify-between px-2">
            {/* Step 1: Gửi yêu cầu */}
            <View className="items-center">
              <View className="w-8 h-8 rounded-full bg-brand-700 items-center justify-center shadow-sm">
                <Check size={16} color="#ffffff" strokeWidth={3} />
              </View>
              <Text className="text-xs font-bold text-ink mt-2">Gửi yêu cầu</Text>
              <Text className="text-[10px] text-muted mt-0.5">{currentTime}</Text>
            </View>

            {/* Line 1 */}
            <View
              className={`flex-1 h-[2px] mx-2 -mt-6 ${
                isApproved ? 'bg-brand-700' : 'bg-orange-400'
              }`}
            />

            {/* Step 2: Tài xế duyệt */}
            <View className="items-center">
              <View
                className={`w-8 h-8 rounded-full items-center justify-center ${
                  isApproved ? 'bg-brand-700' : 'bg-white border-2 border-orange-500'
                }`}
              >
                {isApproved ? (
                  <Check size={16} color="#ffffff" strokeWidth={3} />
                ) : (
                  <Text className="text-orange-600 font-bold text-xs">2</Text>
                )}
              </View>
              <Text
                className={`text-xs font-bold mt-2 ${isApproved ? 'text-ink' : 'text-orange-600'}`}
              >
                Tài xế duyệt
              </Text>
              <Text
                className={`text-[10px] mt-0.5 ${
                  isApproved ? 'text-brand-700 font-semibold' : 'text-orange-500'
                }`}
              >
                {isApproved ? 'Đã duyệt' : 'Đang chờ...'}
              </Text>
            </View>

            {/* Line 2 */}
            <View
              className={`flex-1 h-[2px] mx-2 -mt-6 ${isApproved ? 'bg-brand-700' : 'bg-gray-200'}`}
            />

            {/* Step 3: Xác nhận */}
            <View className="items-center">
              <View
                className={`w-8 h-8 rounded-full items-center justify-center ${
                  isApproved ? 'bg-brand-700' : 'bg-gray-100'
                }`}
              >
                {isApproved ? (
                  <Check size={16} color="#ffffff" strokeWidth={3} />
                ) : (
                  <Text className="text-muted font-bold text-xs">3</Text>
                )}
              </View>
              <Text
                className={`text-xs mt-2 ${
                  isApproved ? 'font-bold text-ink' : 'font-semibold text-muted'
                }`}
              >
                Khởi hành
              </Text>
              <Text className="text-[10px] text-muted mt-0.5">{departureLabel}</Text>
            </View>
          </View>
        </View>

        {/* ── Booking Details Summary Card ── */}
        <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3">
          <Text className="text-xs font-bold text-muted uppercase tracking-wider mb-3">
            Tóm tắt yêu cầu đặt chỗ
          </Text>

          <View className="space-y-2">
            <View className="flex-row items-start mb-2">
              <View className="w-2.5 h-2.5 rounded-full bg-emerald-600 mt-1 mr-2.5" />
              <View className="flex-1">
                <Text className="text-[11px] text-muted">Điểm đón:</Text>
                <Text className="text-xs font-bold text-ink">{pickupLabel}</Text>
              </View>
            </View>

            <View className="flex-row items-start mb-2">
              <View className="w-2.5 h-2.5 rounded-sm bg-orange-500 mt-1 mr-2.5" />
              <View className="flex-1">
                <Text className="text-[11px] text-muted">Điểm trả:</Text>
                <Text className="text-xs font-bold text-ink">{dropoffLabel}</Text>
              </View>
            </View>

            <View className="pt-2 border-t border-gray-100 flex-row justify-between items-center">
              <View className="flex-row items-center">
                <User size={13} color={colors.textSecondary} />
                <Text className="text-xs text-muted ml-1.5">Số lượng ghế:</Text>
              </View>
              <Text className="text-xs font-bold text-ink">{seats} chỗ</Text>
            </View>

            <View className="flex-row justify-between items-center">
              <View className="flex-row items-center">
                <Clock size={13} color={colors.textSecondary} />
                <Text className="text-xs text-muted ml-1.5">Giờ khởi hành:</Text>
              </View>
              <Text className="text-xs font-bold text-brand-700">{departureLabel}</Text>
            </View>

            <View className="flex-row justify-between items-center pt-1 border-t border-dashed border-gray-200">
              <Text className="text-xs font-bold text-ink">Tổng tiền tạm tính:</Text>
              <Text className="text-sm font-extrabold text-brand-900">{totalPrice}</Text>
            </View>

            {message ? (
              <View className="mt-2 p-2.5 bg-gray-50 rounded-xl">
                <Text className="text-[11px] text-muted">Lời nhắn cho tài xế:</Text>
                <Text className="text-xs text-ink italic mt-0.5">{`"${message}"`}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* ── Driver Info Card ── */}
        <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-3 flex-row items-center justify-between">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-12 h-12 rounded-full bg-brand-50 items-center justify-center mr-3">
              <Text className="text-brand-900 font-bold text-base">{driverInitials}</Text>
            </View>

            <View className="flex-1">
              <View className="flex-row items-center">
                <Text className="text-base font-bold text-ink mr-1.5">{driverName}</Text>
                <ShieldCheck size={15} color={colors.primary} />
              </View>
              <Text className="text-xs text-muted mt-0.5">
                ★ {driverRating} · {vehicleName} ({vehicleColor})
              </Text>
              <Text className="text-[11px] font-mono font-bold text-brand-800 mt-0.5">
                {vehiclePlate} {driverPhone ? `· ${driverPhone}` : ''}
              </Text>
            </View>
          </View>

          <TouchableOpacity className="bg-brand-50 px-3.5 py-2 rounded-xl flex-row items-center border border-brand-200 active:bg-brand-100">
            <MessageSquare size={14} color={colors.primary} />
            <Text className="text-xs font-bold text-brand-900 ml-1.5">Nhắn tin</Text>
          </TouchableOpacity>
        </View>

        {/* ── Demo Simulation Card ── */}
        <View className="bg-brand-50/80 border border-brand-200 rounded-2xl p-4 flex-row items-center justify-between shadow-sm mb-4">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-8 h-8 rounded-full bg-brand-100 items-center justify-center mr-2.5">
              <Zap size={16} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-brand-900">
                Demo: Giả lập tài xế phê duyệt ngay
              </Text>
              <Text className="text-[10px] text-brand-700 mt-0.5">
                Xem phản hồi giao diện khi được duyệt
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSimulateApproval}
            disabled={isApproved}
            className={`px-3 py-2 rounded-xl ${
              isApproved ? 'bg-gray-300' : 'bg-brand-700 active:bg-brand-900'
            }`}
          >
            <Text className="text-white text-xs font-bold">
              {isApproved ? 'Đã duyệt' : 'Duyệt ngay'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Bottom Action Buttons ── */}
      <View className="bg-white px-4 py-3.5 border-t border-gray-100 flex-row items-center shadow-lg">
        <TouchableOpacity
          onPress={handleCancelBooking}
          className="flex-1 bg-white border border-gray-200 py-3.5 rounded-2xl items-center justify-center mr-2 active:bg-canvas"
        >
          <Text className="text-red-600 font-bold text-sm">Hủy yêu cầu</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          className="flex-1 bg-brand-700 py-3.5 rounded-2xl items-center justify-center ml-2 active:bg-brand-900 shadow-md shadow-brand-700/20"
        >
          <Text className="text-white font-bold text-sm">Về trang chủ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
