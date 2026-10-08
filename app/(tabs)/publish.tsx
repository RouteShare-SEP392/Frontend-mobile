import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import {
  ShieldAlert,
  Car,
  Bike,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Clock,
  AlertCircle,
  Zap,
  XCircle,
  RefreshCw,
} from 'lucide-react-native';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';
import { useDriverKyc } from '@/hooks/use-driver-kyc';
import { usePublishTrip } from '@/hooks/use-publish-trip';
import { RouteAddressPicker } from '@/components/home/route-address-picker';
import { RouteMap } from '@/components/map/route-map';
import { DatePickerModal } from '@/components/home/date-picker-modal';
import { TimePickerModal } from '@/components/home/time-picker-modal';

export default function PublishScreen() {
  const router = useRouter();
  const {
    data,
    loading,
    refetch: refetchMe,
  } = useQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'cache-and-network',
  });
  const { profile, summary, refetch: refetchKyc, refreshing } = useDriverKyc();

  // Auto-refresh when user focuses on the Publish tab
  useFocusEffect(
    useCallback(() => {
      refetchMe?.();
      refetchKyc?.();
    }, [refetchMe, refetchKyc]),
  );

  const user = data?.me;
  const isDriverApproved = user?.isDriverApproved === true;

  const wizard = usePublishTrip();

  const wizardOrigin = wizard.origin;
  const mapOrigin = useMemo(() => {
    if (!wizardOrigin) return undefined;
    return {
      latitude: wizardOrigin.latitude,
      longitude: wizardOrigin.longitude,
      label: wizardOrigin.label,
    };
  }, [wizardOrigin]);

  const wizardDestination = wizard.destination;
  const mapDestination = useMemo(() => {
    if (!wizardDestination) return undefined;
    return {
      latitude: wizardDestination.latitude,
      longitude: wizardDestination.longitude,
      label: wizardDestination.label,
    };
  }, [wizardDestination]);

  // Modals for Step 4
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(() => new Date());

  if (loading && !user) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color="#10b981" />
        <Text className="text-xs text-gray-500 mt-2">Đang kiểm tra quyền tài xế...</Text>
      </SafeAreaView>
    );
  }

  // ── Gating: Hồ sơ đang chờ Admin phê duyệt ──
  const isPendingReview =
    !isDriverApproved &&
    summary.hasProfile &&
    (summary.profileStatus === 'PENDING' ||
      summary.identityStatus === 'PENDING' ||
      summary.licenseStatus === 'PENDING');

  if (isPendingReview) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <ScrollView
          className="flex-1 px-5 pt-6"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                refetchMe();
                refetchKyc();
              }}
              colors={['#10b981']}
            />
          }
        >
          <View className="mb-5">
            <Text className="text-2xl font-bold text-gray-900">Đăng chuyến đi</Text>
            <Text className="text-xs text-gray-500 mt-1">
              Dành cho tài xế có lộ trình đi sẵn và còn ghế trống
            </Text>
          </View>

          {/* Pending Review Card */}
          <View className="bg-white rounded-3xl p-6 border border-amber-200 shadow-sm items-center mb-6">
            <View className="w-16 h-16 rounded-full bg-amber-50 items-center justify-center mb-4 border-2 border-amber-200">
              <Clock size={32} color="#d97706" />
            </View>

            <Text className="text-lg font-bold text-gray-900 text-center">
              Hồ sơ đang chờ Admin xét duyệt
            </Text>

            <Text className="text-xs text-gray-600 text-center mt-2 mb-6 leading-5">
              Hồ sơ đăng ký tài xế (CCCD, GPLX, Phương tiện) của bạn đã được gửi thành công và đang
              được quản trị viên kiểm tra. Bạn sẽ có thể tạo chuyến đi ngay sau khi được duyệt.
            </Text>

            <View className="w-full bg-amber-50/60 rounded-2xl p-4 mb-6 space-y-2.5">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-gray-700 font-medium">Căn cước công dân (CCCD)</Text>
                <Text className="text-xs font-bold text-amber-700">
                  {summary.identityStatus === 'APPROVED' ? '✅ Đã duyệt' : '⏳ Chờ duyệt'}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-gray-700 font-medium">Giấy phép lái xe (GPLX)</Text>
                <Text className="text-xs font-bold text-amber-700">
                  {summary.licenseStatus === 'APPROVED' ? '✅ Đã duyệt' : '⏳ Chờ duyệt'}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-gray-700 font-medium">Phương tiện & Cà-vẹt</Text>
                <Text className="text-xs font-bold text-amber-700">
                  {summary.hasApprovedVehicle ? '✅ Đã duyệt' : '⏳ Chờ duyệt'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/driver-profile')}
              className="w-full bg-emerald-500 py-3.5 rounded-xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600 mb-3"
            >
              <Text className="text-white font-bold text-sm">Xem chi tiết hồ sơ tài xế</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                refetchMe();
                refetchKyc();
              }}
              className="w-full bg-gray-100 py-3.5 rounded-xl items-center justify-center flex-row active:bg-gray-200"
            >
              <RefreshCw size={16} color="#374151" className="mr-2" />
              <Text className="text-gray-700 font-semibold text-sm ml-1.5">Làm mới trạng thái</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Gating: Hồ sơ bị từ chối ──
  if (!isDriverApproved && summary.profileStatus === 'REJECTED') {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
          <View className="bg-white rounded-3xl p-6 border border-red-200 shadow-sm items-center mb-6">
            <View className="w-16 h-16 rounded-full bg-red-50 items-center justify-center mb-4 border-2 border-red-200">
              <XCircle size={32} color="#dc2626" />
            </View>
            <Text className="text-lg font-bold text-red-900 text-center">
              Hồ sơ chưa được phê duyệt
            </Text>
            <Text className="text-xs text-gray-600 text-center mt-2 mb-6 leading-5">
              {profile?.rejectionReason ||
                'Vui lòng kiểm tra lý do và nộp lại giấy tờ để hoàn tất đăng ký.'}
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/driver-profile')}
              className="w-full bg-emerald-500 py-3.5 rounded-xl items-center justify-center shadow-md shadow-emerald-200"
            >
              <Text className="text-white font-bold text-sm">Xem và nộp lại giấy tờ</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── Soft-Gate: Tài xế chưa gửi đăng ký KYC ──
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
                onPress={() => router.push('/driver-onboarding')}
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
              onPress={() => router.push('/driver-onboarding')}
              className="w-full bg-emerald-500 py-3.5 rounded-xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600 mb-3"
            >
              <Text className="text-white font-bold text-sm">Đăng ký làm tài xế</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/driver-profile')}
              className="w-full bg-gray-100 py-3.5 rounded-xl items-center justify-center active:bg-gray-200"
            >
              <Text className="text-gray-700 font-semibold text-sm">Xem trạng thái hồ sơ</Text>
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

  // ── Success State ──
  if (wizard.submissionSuccess) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center px-5">
        <View className="bg-white rounded-3xl p-6 items-center border border-gray-100 shadow-md w-full max-w-sm">
          <View className="w-16 h-16 rounded-full bg-emerald-100 items-center justify-center mb-3">
            <CheckCircle2 size={36} color="#059669" />
          </View>
          <Text className="text-xl font-bold text-gray-900 text-center">
            Đăng chuyến thành công!
          </Text>
          <Text className="text-xs text-gray-500 text-center mt-1 leading-5">
            Lộ trình của bạn đã được xuất bản lên RouteShare. Hành khách có thể tìm thấy và gửi yêu
            cầu ghép xe.
          </Text>

          {/* Trip Summary Card */}
          <View className="w-full bg-gray-50 rounded-2xl p-4 my-4 border border-gray-100">
            <View className="flex-row items-center mb-2">
              <View className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2" />
              <Text className="text-xs text-gray-800 font-semibold flex-1" numberOfLines={1}>
                {wizard.origin?.label}
              </Text>
            </View>
            <View className="flex-row items-center mb-3">
              <View className="w-2.5 h-2.5 rounded-sm bg-orange-500 mr-2" />
              <Text className="text-xs text-gray-800 font-semibold flex-1" numberOfLines={1}>
                {wizard.destination?.label}
              </Text>
            </View>

            <View className="h-[1px] bg-gray-200/80 my-2" />

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Clock size={12} color="#6b7280" />
                <Text className="text-[11px] text-gray-600 ml-1 font-medium">
                  {wizard.departureTimeStr} - {wizard.departureDate.toLocaleDateString('vi-VN')}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Car size={12} color="#6b7280" />
                <Text className="text-[11px] text-gray-600 ml-1 font-medium">
                  {wizard.selectedVehicle?.plateNumber}
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <TouchableOpacity
            onPress={() => {
              wizard.resetWizard();
              router.push('/(tabs)/my-trips');
            }}
            className="w-full bg-emerald-500 py-3.5 rounded-xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600"
          >
            <Text className="text-white font-bold text-sm">Xem chuyến đi của tôi</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={wizard.resetWizard}
            className="w-full bg-gray-100 py-3 rounded-xl items-center justify-center mt-2.5 active:bg-gray-200"
          >
            <Text className="text-gray-700 font-semibold text-xs">Đăng thêm chuyến khác</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Approved Driver Flow: 4-Step Publish Wizard ──
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-4 flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900">Đăng chuyến đi</Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              Bước {wizard.currentStep}/4:{' '}
              {wizard.currentStep === 1
                ? 'Chọn Xe & Ghế trống'
                : wizard.currentStep === 2
                  ? 'Lộ trình di chuyển'
                  : wizard.currentStep === 3
                    ? 'Chi phí san sẻ'
                    : 'Thời gian & Xác nhận'}
            </Text>
          </View>
          <View className="bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex-row items-center">
            <ShieldCheck size={14} color="#059669" />
            <Text className="text-[11px] font-bold text-emerald-700 ml-1">Tài xế đã duyệt</Text>
          </View>
        </View>

        {/* Step Progress Bar */}
        <View className="flex-row items-center mb-6 space-x-1.5">
          {[1, 2, 3, 4].map((step) => (
            <View
              key={step}
              className={`flex-1 h-1.5 rounded-full ${
                step <= wizard.currentStep ? 'bg-emerald-500' : 'bg-gray-200'
              }`}
            />
          ))}
        </View>

        {/* Error Alert */}
        {wizard.submissionError && (
          <View className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 flex-row items-center">
            <AlertCircle size={18} color="#ef4444" />
            <Text className="text-xs text-red-700 ml-2 flex-1">{wizard.submissionError}</Text>
          </View>
        )}

        {/* ── STEP 1: VEHICLE & SEATS ── */}
        {wizard.currentStep === 1 && (
          <View className="space-y-4">
            <Text className="text-sm font-bold text-gray-800">
              1. Chọn phương tiện cho chuyến đi
            </Text>

            {wizard.loadingVehicles && wizard.approvedVehicles.length === 0 ? (
              <ActivityIndicator size="small" color="#10b981" />
            ) : wizard.approvedVehicles.length === 0 ? (
              <View className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
                <Text className="text-xs text-amber-800 font-semibold">Chưa có xe được duyệt</Text>
                <Text className="text-[11px] text-amber-700 mt-1">
                  Vui lòng thêm xe và chờ xét duyệt cà-vẹt trước khi đăng chuyến.
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/add-vehicle')}
                  className="mt-3 bg-amber-600 py-2 rounded-lg items-center"
                >
                  <Text className="text-white text-xs font-bold">Thêm phương tiện mới</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="space-y-2.5">
                {wizard.approvedVehicles.map((vehicle) => {
                  const isSelected = vehicle.id === wizard.selectedVehicleId;
                  const VehicleIcon = vehicle.vehicleType === 'MOTORBIKE' ? Bike : Car;
                  return (
                    <TouchableOpacity
                      key={vehicle.id}
                      onPress={() => wizard.setSelectedVehicleId(vehicle.id)}
                      className={`p-4 rounded-2xl border ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/40'
                          : 'border-gray-200 bg-white'
                      } flex-row items-center justify-between`}
                    >
                      <View className="flex-row items-center flex-1">
                        <View className="w-10 h-10 rounded-xl bg-gray-100 items-center justify-center mr-3">
                          <VehicleIcon size={20} color={isSelected ? '#059669' : '#6b7280'} />
                        </View>
                        <View className="flex-1">
                          <Text className="text-sm font-bold text-gray-900">
                            {vehicle.make} {vehicle.model}
                          </Text>
                          <Text className="text-xs text-gray-500 mt-0.5">
                            Biển số: {vehicle.plateNumber} · {vehicle.seatCapacity} chỗ
                          </Text>
                        </View>
                      </View>
                      {isSelected && <CheckCircle2 size={20} color="#059669" />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Seat selection */}
            {wizard.selectedVehicle && (
              <View className="bg-white rounded-2xl p-4 border border-gray-100 mt-4 shadow-sm">
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-xs font-bold text-gray-800">Số ghế trống chia sẻ</Text>
                    <Text className="text-[11px] text-gray-400">
                      Tối đa {Math.max(1, wizard.selectedVehicle.seatCapacity - 1)} ghế (trừ ghế tài
                      xế)
                    </Text>
                  </View>
                  <View className="flex-row items-center space-x-3">
                    <TouchableOpacity
                      onPress={() => wizard.setSeatsOffered(Math.max(1, wizard.seatsOffered - 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
                    >
                      <Text className="text-base font-bold text-gray-700">-</Text>
                    </TouchableOpacity>
                    <Text className="text-base font-bold text-gray-900 w-6 text-center">
                      {wizard.seatsOffered}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        wizard.setSeatsOffered(
                          Math.min(
                            Math.max(1, wizard.selectedVehicle.seatCapacity - 1),
                            wizard.seatsOffered + 1,
                          ),
                        )
                      }
                      className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
                    >
                      <Text className="text-base font-bold text-gray-700">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Luggage Capacity */}
                <View className="mt-4 pt-3 border-t border-gray-100">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-xs font-bold text-gray-800">Hành lý mang theo</Text>
                  </View>
                  <View className="flex-row space-x-2">
                    {[
                      { key: 'NO_LUGGAGE', label: 'Không hành lý' },
                      { key: 'SMALL', label: 'Balo nhỏ' },
                      { key: 'MEDIUM', label: 'Vali vừa' },
                      { key: 'LARGE', label: 'Vali lớn' },
                    ]
                      .filter(
                        (lug) =>
                          wizard.selectedVehicle?.vehicleType !== 'MOTORBIKE' ||
                          lug.key === 'NO_LUGGAGE' ||
                          lug.key === 'SMALL',
                      )
                      .map((lug) => (
                        <TouchableOpacity
                          key={lug.key}
                          onPress={() => wizard.setLuggageAllowed(lug.key as any)}
                          className={`flex-1 py-2 rounded-xl items-center border ${
                            wizard.luggageAllowed === lug.key
                              ? 'bg-emerald-50 border-emerald-500'
                              : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <Text
                            className={`text-xs font-semibold ${
                              wizard.luggageAllowed === lug.key
                                ? 'text-emerald-700'
                                : 'text-gray-600'
                            }`}
                          >
                            {lug.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                  </View>
                </View>

                {/* Instant Booking Toggle */}
                <TouchableOpacity
                  onPress={() => wizard.setIsInstantBooking(!wizard.isInstantBooking)}
                  className="mt-4 pt-3 border-t border-gray-100 flex-row items-center justify-between"
                >
                  <View className="flex-row items-center flex-1">
                    <Zap size={16} color={wizard.isInstantBooking ? '#059669' : '#9ca3af'} />
                    <View className="ml-2 flex-1">
                      <Text className="text-xs font-bold text-gray-800">Duyệt tự động</Text>
                      <Text className="text-[11px] text-gray-400">
                        Hành khách không cần chờ bạn phê duyệt từng lượt đặt
                      </Text>
                    </View>
                  </View>
                  <View
                    className={`w-10 h-6 rounded-full p-0.5 ${
                      wizard.isInstantBooking ? 'bg-emerald-500' : 'bg-gray-300'
                    }`}
                  >
                    <View
                      className={`w-5 h-5 rounded-full bg-white transition-all ${
                        wizard.isInstantBooking ? 'ml-auto' : ''
                      }`}
                    />
                  </View>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              onPress={() => wizard.setCurrentStep(2)}
              disabled={!wizard.selectedVehicle}
              className={`py-4 rounded-xl items-center justify-center mt-6 flex-row ${
                wizard.selectedVehicle
                  ? 'bg-emerald-500 shadow-md shadow-emerald-200'
                  : 'bg-gray-300'
              }`}
            >
              <Text className="text-white font-bold text-sm">Tiếp tục: Chọn lộ trình</Text>
              <ArrowRight size={16} color="#ffffff" className="ml-2" />
            </TouchableOpacity>
          </View>
        )}

        {/* ── STEP 2: ROUTE SELECTION ── */}
        {wizard.currentStep === 2 && (
          <View className="space-y-4">
            <Text className="text-sm font-bold text-gray-800">
              2. Thiết lập lộ trình xuất phát và điểm đến
            </Text>

            <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <RouteAddressPicker
                origin={wizard.origin}
                destination={wizard.destination}
                onChangeOrigin={wizard.setOrigin}
                onChangeDestination={wizard.setDestination}
                onSwap={() => {
                  const temp = wizard.origin;
                  wizard.setOrigin(wizard.destination);
                  wizard.setDestination(temp);
                }}
              />
            </View>

            <View className="flex-row space-x-3 mt-6">
              <TouchableOpacity
                onPress={() => wizard.setCurrentStep(1)}
                className="flex-1 bg-gray-100 py-3.5 rounded-xl items-center"
              >
                <Text className="text-gray-700 font-semibold text-xs">Quay lại</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={wizard.computeAndGoToStep3}
                disabled={!wizard.origin || !wizard.destination || wizard.previewLoading}
                className={`flex-2 py-3.5 rounded-xl items-center justify-center flex-row px-6 ${
                  wizard.origin && wizard.destination && !wizard.previewLoading
                    ? 'bg-emerald-500 shadow-md shadow-emerald-200'
                    : 'bg-gray-300'
                }`}
              >
                {wizard.previewLoading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Text className="text-white font-bold text-xs">Xem lộ trình & giá</Text>
                    <ArrowRight size={14} color="#ffffff" className="ml-1.5" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── STEP 3: ROUTE PREVIEW & FARE ── */}
        {wizard.currentStep === 3 && (
          <View className="space-y-4">
            <Text className="text-sm font-bold text-gray-800">
              3. Xem lộ trình & Thiết lập chi phí san sẻ
            </Text>

            {/* Real Interactive Mapbox Map */}
            <View className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm mb-2">
              <RouteMap
                height={240}
                origin={mapOrigin}
                destination={mapDestination}
                showDetailTags={true}
                interactive={true}
              />
            </View>

            {/* Fare Breakdown Card */}
            <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mt-3">
              <View className="flex-row items-center justify-between pb-3 border-b border-gray-100">
                <Text className="text-xs text-gray-500">Khoảng cách di chuyển</Text>
                <Text className="text-sm font-bold text-gray-900">
                  {wizard.routeData?.distanceKm} km (~{wizard.routeData?.durationMinutes} phút)
                </Text>
              </View>

              <View className="py-3 border-b border-gray-100">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-xs font-bold text-gray-800">
                    Đơn giá xăng xe san sẻ / km
                  </Text>
                  <Text className="text-sm font-bold text-emerald-600">
                    {wizard.costPerKm.toLocaleString('vi-VN')} đ/km
                  </Text>
                </View>

                {/* Slider / Steppers for Cost Per Km */}
                <View className="flex-row items-center space-x-2">
                  {[800, 1000, 1200, 1500, 2000].map((rate) => (
                    <TouchableOpacity
                      key={rate}
                      onPress={() => wizard.setCostPerKm(rate)}
                      className={`flex-1 py-1.5 rounded-lg items-center border ${
                        wizard.costPerKm === rate
                          ? 'bg-emerald-500 border-emerald-500'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-semibold ${
                          wizard.costPerKm === rate ? 'text-white' : 'text-gray-600'
                        }`}
                      >
                        {rate / 1000}k
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text className="text-[10px] text-gray-400 mt-1.5">
                  Mức giá trần phi thương mại: 800đ - 2.500đ / km / ghế
                </Text>
              </View>

              <View className="pt-3 flex-row items-center justify-between">
                <Text className="text-xs font-bold text-gray-900">Giá vé dự kiến mỗi ghế:</Text>
                <Text className="text-base font-extrabold text-emerald-600">
                  ~{wizard.estimatedFareTotal.toLocaleString('vi-VN')} đ
                </Text>
              </View>
            </View>

            <View className="flex-row space-x-3 mt-6">
              <TouchableOpacity
                onPress={() => wizard.setCurrentStep(2)}
                className="flex-1 bg-gray-100 py-3.5 rounded-xl items-center"
              >
                <Text className="text-gray-700 font-semibold text-xs">Quay lại</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => wizard.setCurrentStep(4)}
                className="flex-2 bg-emerald-500 py-3.5 rounded-xl items-center justify-center flex-row px-6 shadow-md shadow-emerald-200"
              >
                <Text className="text-white font-bold text-xs">Tiếp: Chọn giờ xuất phát</Text>
                <ArrowRight size={14} color="#ffffff" className="ml-1.5" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── STEP 4: SCHEDULE & CONFIRM ── */}
        {wizard.currentStep === 4 && (
          <View className="space-y-4">
            <Text className="text-sm font-bold text-gray-800">
              4. Chọn thời gian xuất phát & Xác nhận
            </Text>

            <View className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm space-y-3">
              {/* Date button */}
              <TouchableOpacity
                onPress={() => setShowDatePicker(true)}
                className="flex-row items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200"
              >
                <View className="flex-row items-center">
                  <Calendar size={18} color="#059669" />
                  <Text className="text-xs font-semibold text-gray-800 ml-2.5">
                    Ngày đi: {wizard.departureDate.toLocaleDateString('vi-VN')}
                  </Text>
                </View>
                <Text className="text-xs text-emerald-600 font-bold">Thay đổi</Text>
              </TouchableOpacity>

              {/* Time button */}
              <TouchableOpacity
                onPress={() => setShowTimePicker(true)}
                className="flex-row items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200"
              >
                <View className="flex-row items-center">
                  <Clock size={18} color="#3b82f6" />
                  <Text className="text-xs font-semibold text-gray-800 ml-2.5">
                    Giờ khởi hành: {wizard.departureTimeStr}
                  </Text>
                </View>
                <Text className="text-xs text-blue-600 font-bold">Thay đổi</Text>
              </TouchableOpacity>

              {/* Driver Notes */}
              <View className="mt-2">
                <Text className="text-xs font-bold text-gray-800 mb-1">
                  Ghi chú cho hành khách (tùy chọn)
                </Text>
                <TextInput
                  value={wizard.driverNotes}
                  onChangeText={wizard.setDriverNotes}
                  placeholder="Ví dụ: Đón tại sảnh chính, xe có điều hòa mát mẻ..."
                  placeholderTextColor="#9ca3af"
                  className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-800"
                  multiline
                  numberOfLines={2}
                />
              </View>
            </View>

            {/* Summary Box */}
            <View className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 space-y-2">
              <Text className="text-xs font-bold text-emerald-900">Tóm tắt chuyến đi</Text>
              <Text className="text-[11px] text-emerald-800">
                • Tuyến: {wizard.origin?.label.split(',')[0]} ➔{' '}
                {wizard.destination?.label.split(',')[0]}
              </Text>
              <Text className="text-[11px] text-emerald-800">
                • Phương tiện: {wizard.selectedVehicle?.make} {wizard.selectedVehicle?.model} (
                {wizard.selectedVehicle?.plateNumber})
              </Text>
              <Text className="text-[11px] text-emerald-800">
                • Số ghế mở bán: {wizard.seatsOffered} ghế trống
              </Text>
              <Text className="text-[11px] text-emerald-800 font-bold">
                • Giá san sẻ: ~{wizard.estimatedFareTotal.toLocaleString('vi-VN')} đ / ghế
              </Text>
            </View>

            <View className="flex-row space-x-3 mt-6 mb-8">
              <TouchableOpacity
                onPress={() => wizard.setCurrentStep(3)}
                className="flex-1 bg-gray-100 py-3.5 rounded-xl items-center"
              >
                <Text className="text-gray-700 font-semibold text-xs">Quay lại</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={wizard.handleSubmitTrip}
                disabled={wizard.isSubmitting}
                className="flex-2 bg-emerald-500 py-3.5 rounded-xl items-center justify-center flex-row px-6 shadow-md shadow-emerald-200"
              >
                {wizard.isSubmitting ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text className="text-white font-bold text-xs">Đăng chuyến đi ngay</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Date Picker Modal */}
        <DatePickerModal
          visible={showDatePicker}
          selectedDate={wizard.departureDate}
          calendarViewDate={calendarViewDate}
          onPrevMonth={() =>
            setCalendarViewDate(
              new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1),
            )
          }
          onNextMonth={() =>
            setCalendarViewDate(
              new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1),
            )
          }
          onSelectDay={(day) => {
            wizard.setDepartureDate(day);
            setShowDatePicker(false);
          }}
          onClose={() => setShowDatePicker(false)}
        />

        {/* Time Picker Modal */}
        <TimePickerModal
          visible={showTimePicker}
          value={wizard.departureTimeStr}
          onConfirm={(time) => {
            wizard.setDepartureTimeStr(time);
            setShowTimePicker(false);
          }}
          onClose={() => setShowTimePicker(false)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
