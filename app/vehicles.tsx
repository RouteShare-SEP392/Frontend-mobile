import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery, useMutation } from '@apollo/client/react';
import {
  ChevronLeft,
  RefreshCw,
  Plus,
  Car,
  Bike,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { GET_MY_VEHICLES, VehicleItem } from '@/graphql/queries/driver.queries';
import { TOGGLE_VEHICLE_ACTIVE } from '@/graphql/mutations/driver.mutations';

export default function VehiclesScreen() {
  const router = useRouter();
  const { data, loading, error, refetch } = useQuery<{ myVehicles: VehicleItem[] }>(
    GET_MY_VEHICLES,
    { fetchPolicy: 'network-only' },
  );

  const [toggleVehicleActive, { loading: toggling }] = useMutation(TOGGLE_VEHICLE_ACTIVE);

  const vehicles = data?.myVehicles || [];

  const handleToggleActive = async (vehicleId: string, currentActive: boolean) => {
    try {
      await toggleVehicleActive({
        variables: { vehicleId },
      });
      refetch();
    } catch (err: any) {
      Alert.alert(
        'Lỗi trạng thái xe',
        err.message || 'Không thể thay đổi trạng thái kích hoạt xe.',
      );
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <View className="flex-row items-center bg-brand-50 px-2.5 py-0.5 rounded-full border border-brand-200">
            <CheckCircle2 size={12} color="#1F5C45" />
            <Text className="text-brand-700 text-[11px] font-bold ml-1">Đã kiểm duyệt</Text>
          </View>
        );
      case 'PENDING':
        return (
          <View className="flex-row items-center bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
            <Clock size={12} color="#d97706" />
            <Text className="text-amber-700 text-[11px] font-bold ml-1">Chờ duyệt cà-vẹt</Text>
          </View>
        );
      case 'REJECTED':
        return (
          <View className="flex-row items-center bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
            <XCircle size={12} color="#dc2626" />
            <Text className="text-red-700 text-[11px] font-bold ml-1">Bị từ chối</Text>
          </View>
        );
      default:
        return (
          <View className="flex-row items-center bg-gray-100 px-2.5 py-0.5 rounded-full">
            <Text className="text-muted text-[11px] font-medium">Chưa xác thực</Text>
          </View>
        );
    }
  };

  const getVehicleTypeLabel = (type: string) => {
    switch (type) {
      case 'MOTORBIKE':
        return 'Xe máy (2 bánh)';
      case 'CAR_7_SEATS':
        return 'Ô tô 7 chỗ';
      case 'CAR_4_SEATS':
      default:
        return 'Ô tô 4-5 chỗ';
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      {/* Top App Bar */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-canvas items-center justify-center mr-2 active:bg-gray-100"
        >
          <ChevronLeft size={22} color="#1A1F1C" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-ink flex-1">Phương tiện của tôi</Text>
        <TouchableOpacity
          onPress={() => refetch()}
          className="w-10 h-10 rounded-full bg-canvas items-center justify-center active:bg-gray-100"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#1F5C45" />
          ) : (
            <RefreshCw size={18} color="#1F5C45" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {loading && vehicles.length === 0 ? (
          <View className="py-16 items-center justify-center">
            <ActivityIndicator size="large" color="#1F5C45" />
            <Text className="text-xs text-muted mt-2">Đang tải danh sách phương tiện...</Text>
          </View>
        ) : vehicles.length === 0 ? (
          <View className="bg-white rounded-3xl p-8 items-center border border-gray-100 shadow-sm mt-6">
            <View className="w-16 h-16 rounded-full bg-brand-50 items-center justify-center mb-3">
              <Car size={32} color="#1F5C45" />
            </View>
            <Text className="text-base font-bold text-ink text-center">
              Bạn chưa có phương tiện nào
            </Text>
            <Text className="text-xs text-muted text-center mt-1 mb-6 leading-5">
              Thêm phương tiện cá nhân (ô tô hoặc xe máy) và nộp ảnh giấy đăng ký xe (cà-vẹt) để bắt
              đầu đăng chuyến đi san sẻ chi phí.
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/add-vehicle')}
              className="bg-brand-700 px-6 py-3 rounded-xl flex-row items-center shadow-md shadow-brand-200 active:bg-brand-900"
            >
              <Plus size={18} color="#ffffff" />
              <Text className="text-white font-bold text-sm ml-2">Thêm phương tiện mới</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="space-y-4 pb-20">
            {vehicles.map((v) => (
              <View
                key={v.id}
                className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-4"
              >
                {/* Header row: Name & Active Switch */}
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center flex-1 pr-2">
                    <View className="w-10 h-10 rounded-2xl bg-brand-50 items-center justify-center mr-3">
                      {v.vehicleType === 'MOTORBIKE' ? (
                        <Bike size={20} color="#1F5C45" />
                      ) : (
                        <Car size={20} color="#1F5C45" />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-bold text-ink" numberOfLines={1}>
                        {v.make} {v.model} {v.year ? `(${v.year})` : ''}
                      </Text>
                      <Text className="text-xs text-muted mt-0.5">
                        {getVehicleTypeLabel(v.vehicleType)} · Màu {v.color}
                      </Text>
                    </View>
                  </View>

                  {/* Active Toggle Switch */}
                  <View className="items-end">
                    <Switch
                      value={v.isActive}
                      onValueChange={() => handleToggleActive(v.id, v.isActive)}
                      trackColor={{ false: '#e5e7eb', true: '#C7D6D0' }}
                      thumbColor={v.isActive ? '#1F5C45' : '#9ca3af'}
                    />
                    <Text className="text-[10px] text-muted mt-0.5">
                      {v.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
                    </Text>
                  </View>
                </View>

                {/* Photo preview if present */}
                {v.photoUrl && (
                  <Image
                    source={{ uri: v.photoUrl }}
                    className="w-full h-36 rounded-2xl bg-gray-100 mb-3 border border-gray-100"
                    resizeMode="cover"
                  />
                )}

                {/* Details row: Plate number & Capacity */}
                <View className="flex-row items-center justify-between bg-canvas rounded-2xl p-3 mb-3">
                  {/* Plate number */}
                  <View className="flex-row items-center">
                    <View className="bg-white border-2 border-gray-800 rounded-lg px-2.5 py-1">
                      <Text className="font-mono font-bold text-ink text-xs tracking-wider">
                        {v.plateNumber}
                      </Text>
                    </View>
                  </View>

                  {/* Seat capacity */}
                  <View className="flex-row items-center">
                    <Users size={14} color="#5B6660" />
                    <Text className="text-xs font-semibold text-ink ml-1.5">
                      {v.seatCapacity} chỗ ngồi
                    </Text>
                  </View>

                  {/* Verification Status */}
                  {renderStatusBadge(v.verificationStatus)}
                </View>

                {/* Comfort Features */}
                {v.comfortFeatures && v.comfortFeatures.length > 0 && (
                  <View className="flex-row flex-wrap gap-1.5 mb-2">
                    {v.comfortFeatures.map((feature, idx) => (
                      <View
                        key={idx}
                        className="bg-brand-50 px-2 py-0.5 rounded-md flex-row items-center"
                      >
                        <Sparkles size={10} color="#1F5C45" />
                        <Text className="text-[10px] text-brand-700 font-medium ml-1">
                          {feature}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                {/* Rejection notice if any */}
                {v.rejectReason && (
                  <View className="bg-red-50 p-2.5 rounded-xl border border-red-100 flex-row items-start mt-1">
                    <AlertCircle size={14} color="#dc2626" className="mt-0.5" />
                    <Text className="text-xs text-red-600 ml-2 flex-1">
                      Lý do từ chối cà-vẹt: {v.rejectReason}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Floating Add Vehicle CTA */}
      <View className="p-4 bg-white border-t border-gray-100 shadow-lg">
        <TouchableOpacity
          onPress={() => router.push('/add-vehicle')}
          className="bg-brand-700 py-3.5 rounded-2xl flex-row items-center justify-center shadow-md shadow-brand-200 active:bg-brand-900"
        >
          <Plus size={20} color="#ffffff" />
          <Text className="text-white font-bold text-base ml-2">Thêm phương tiện mới</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
