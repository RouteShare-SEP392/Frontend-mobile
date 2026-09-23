import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useMutation } from '@apollo/client/react';
import {
  ChevronLeft,
  Car,
  Bike,
  UploadCloud,
  Camera,
  FileText,
  Sparkles,
  Check,
} from 'lucide-react-native';
import { CREATE_VEHICLE, SUBMIT_VEHICLE_VERIFICATION } from '@/graphql/mutations/driver.mutations';
import { useAzureUpload } from '@/hooks/use-azure-upload';

const VEHICLE_TYPES = [
  { id: 'CAR_4_SEATS', label: 'Ô tô 4-5 chỗ', defaultSeats: 5, icon: Car },
  { id: 'CAR_7_SEATS', label: 'Ô tô 7 chỗ', defaultSeats: 7, icon: Car },
  { id: 'MOTORBIKE', label: 'Xe máy', defaultSeats: 2, icon: Bike },
];

const AVAILABLE_COMFORTS = [
  'Điều hòa mát lạnh',
  'Wifi miễn phí',
  'Cáp sạc điện thoại',
  'Khoang hành lý rộng',
  'Không hút thuốc',
  'Nhạc theo yêu cầu',
  'Nước lọc miễn phí',
];

export default function AddVehicleScreen() {
  const router = useRouter();

  const [createVehicle, { loading: creating }] = useMutation<{
    createVehicle: { id: string };
  }>(CREATE_VEHICLE);
  const [submitVehicleVerification, { loading: submittingVerification }] = useMutation(
    SUBMIT_VEHICLE_VERIFICATION,
  );

  const { isUploading, uploadProgress, selectAndUpload } = useAzureUpload();

  // Vehicle info state
  const [vehicleType, setVehicleType] = useState<'CAR_4_SEATS' | 'CAR_7_SEATS' | 'MOTORBIKE'>(
    'CAR_4_SEATS',
  );
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [color, setColor] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [seatCapacity, setSeatCapacity] = useState('5');
  const [selectedComforts, setSelectedComforts] = useState<string[]>([
    'Điều hòa mát lạnh',
    'Không hút thuốc',
  ]);
  const [vehiclePhotoUrl, setVehiclePhotoUrl] = useState('');

  // Vehicle registration (cà-vẹt) state
  const [registrationDocNumber, setRegistrationDocNumber] = useState('');
  const [regFrontUrl, setRegFrontUrl] = useState('');
  const [regBackUrl, setRegBackUrl] = useState('');

  const handleTypeSelect = (type: 'CAR_4_SEATS' | 'CAR_7_SEATS' | 'MOTORBIKE', seats: number) => {
    setVehicleType(type);
    setSeatCapacity(seats.toString());
  };

  const toggleComfort = (feature: string) => {
    if (selectedComforts.includes(feature)) {
      setSelectedComforts(selectedComforts.filter((f) => f !== feature));
    } else {
      setSelectedComforts([...selectedComforts, feature]);
    }
  };

  const handleUploadVehiclePhoto = async () => {
    const res = await selectAndUpload('VEHICLE_PHOTO', 'Tải ảnh chụp xe');
    if (res) setVehiclePhotoUrl(res.fileUrl);
  };

  const handleUploadRegFront = async () => {
    const res = await selectAndUpload('VEHICLE_REGISTRATION', 'Tải ảnh mặt trước Cà-vẹt xe');
    if (res) setRegFrontUrl(res.fileUrl);
  };

  const handleUploadRegBack = async () => {
    const res = await selectAndUpload('VEHICLE_REGISTRATION', 'Tải ảnh mặt sau Cà-vẹt xe');
    if (res) setRegBackUrl(res.fileUrl);
  };

  const handleSubmit = async () => {
    // 1. Validation
    if (!make.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập hãng sản xuất xe (VD: Toyota, Honda...).');
      return;
    }
    if (!model.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên dòng xe (VD: Vios, City, Lead...).');
      return;
    }
    if (!color.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập màu sắc xe.');
      return;
    }
    const cleanPlate = plateNumber.trim().toUpperCase();
    if (!cleanPlate) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập biển số xe.');
      return;
    }
    const seats = parseInt(seatCapacity, 10);
    if (isNaN(seats) || seats < 1) {
      Alert.alert('Lỗi số ghế', 'Số ghế ngồi phải từ 1 trở lên.');
      return;
    }

    try {
      // 2. Create vehicle
      const { data: vehicleData } = await createVehicle({
        variables: {
          input: {
            make: make.trim(),
            model: model.trim(),
            year: year ? parseInt(year, 10) : undefined,
            color: color.trim(),
            plateNumber: cleanPlate,
            vehicleType,
            seatCapacity: seats,
            comfortFeatures: selectedComforts,
            photoUrl: vehiclePhotoUrl || undefined,
          },
        },
      });

      if (!vehicleData?.createVehicle?.id) {
        throw new Error('Không nhận được thông tin phương tiện sau khi tạo.');
      }
      const newVehicleId = vehicleData.createVehicle.id;

      // 3. If registration info provided, submit verification immediately
      if (registrationDocNumber.trim() && regFrontUrl) {
        await submitVehicleVerification({
          variables: {
            input: {
              vehicleId: newVehicleId,
              documentType: 'VEHICLE_REGISTRATION',
              documentNumber: registrationDocNumber.trim(),
              frontPhotoUrl: regFrontUrl,
              backPhotoUrl: regBackUrl || undefined,
            },
          },
        });
      }

      Alert.alert('Thành công', 'Phương tiện đã được đăng ký thành công!', [
        {
          text: 'Về danh sách xe',
          onPress: () => router.back(),
        },
      ]);
    } catch (err: any) {
      Alert.alert('Lỗi đăng ký xe', err.message || 'Không thể tạo phương tiện.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'bottom']}>
      {/* Top App Bar */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center mr-2 active:bg-gray-100"
        >
          <ChevronLeft size={22} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-900 flex-1">Thêm phương tiện mới</Text>
      </View>

      {/* Global Upload Progress Indicator */}
      {isUploading && (
        <View className="bg-emerald-500 px-4 py-2 flex-row items-center justify-center">
          <ActivityIndicator size="small" color="#ffffff" />
          <Text className="text-white text-xs font-semibold ml-2">
            {uploadProgress || 'Đang tải ảnh an toàn lên đám mây...'}
          </Text>
        </View>
      )}

      <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
        {/* Section 1: Loại phương tiện */}
        <Text className="text-xs font-bold uppercase text-gray-400 mb-2 ml-1">
          Loại phương tiện *
        </Text>
        <View className="flex-row space-x-2.5 mb-5">
          {VEHICLE_TYPES.map((type) => {
            const Icon = type.icon;
            const isSelected = vehicleType === type.id;
            return (
              <TouchableOpacity
                key={type.id}
                onPress={() =>
                  handleTypeSelect(
                    type.id as 'CAR_4_SEATS' | 'CAR_7_SEATS' | 'MOTORBIKE',
                    type.defaultSeats,
                  )
                }
                className={`flex-1 p-3.5 rounded-2xl items-center border mr-2 last:mr-0 ${
                  isSelected ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-white'
                }`}
              >
                <Icon size={24} color={isSelected ? '#059669' : '#6b7280'} />
                <Text
                  className={`text-xs font-bold mt-2 text-center ${
                    isSelected ? 'text-emerald-800' : 'text-gray-700'
                  }`}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Section 2: Thông tin chi tiết */}
        <Text className="text-xs font-bold uppercase text-gray-400 mb-2 ml-1">
          Thông tin chi tiết phương tiện
        </Text>
        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-5">
          {/* Hãng xe & Dòng xe */}
          <View className="flex-row space-x-3 mb-3">
            <View className="flex-1 mr-2">
              <Text className="text-xs font-bold text-gray-700 mb-1">Hãng xe *</Text>
              <TextInput
                value={make}
                onChangeText={setMake}
                placeholder="VD: Honda, Toyota..."
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900"
              />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-gray-700 mb-1">Dòng xe (Model) *</Text>
              <TextInput
                value={model}
                onChangeText={setModel}
                placeholder="VD: City, Vios, SH..."
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900"
              />
            </View>
          </View>

          {/* Năm sản xuất & Màu xe */}
          <View className="flex-row space-x-3 mb-3">
            <View className="flex-1 mr-2">
              <Text className="text-xs font-bold text-gray-700 mb-1">Năm sản xuất</Text>
              <TextInput
                value={year}
                onChangeText={setYear}
                keyboardType="number-pad"
                placeholder="VD: 2022"
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900"
              />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-gray-700 mb-1">Màu sơn xe *</Text>
              <TextInput
                value={color}
                onChangeText={setColor}
                placeholder="VD: Trắng, Đen..."
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900"
              />
            </View>
          </View>

          {/* Biển số xe & Số chỗ ngồi */}
          <View className="flex-row space-x-3 mb-3">
            <View className="flex-1 mr-2">
              <Text className="text-xs font-bold text-gray-700 mb-1">Biển số xe *</Text>
              <TextInput
                value={plateNumber}
                onChangeText={setPlateNumber}
                autoCapitalize="characters"
                placeholder="VD: 51G-123.45"
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 font-mono"
              />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-gray-700 mb-1">
                Tổng số chỗ ngồi (theo đăng kiểm) *
              </Text>
              <TextInput
                value={seatCapacity}
                onChangeText={setSeatCapacity}
                keyboardType="number-pad"
                placeholder="VD: 5"
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900"
              />
            </View>
          </View>

          {/* Ảnh chụp xe (tùy chọn) */}
          <Text className="text-xs font-bold text-gray-700 mb-1">Ảnh thực tế xe (tùy chọn)</Text>
          {vehiclePhotoUrl ? (
            <View key="vehicle-has-photo" className="relative mb-2">
              <Image
                source={{ uri: vehiclePhotoUrl }}
                className="w-full h-32 rounded-xl bg-gray-100 border border-gray-200"
                resizeMode="cover"
              />
              <TouchableOpacity
                onPress={handleUploadVehiclePhoto}
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
                className="absolute bottom-1 right-1 px-2 py-1 rounded-md flex-row items-center"
              >
                <Camera size={11} color="#ffffff" />
                <Text className="text-[10px] text-white ml-1 font-semibold">Đổi ảnh</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              key="vehicle-no-photo"
              onPress={handleUploadVehiclePhoto}
              disabled={isUploading}
              className="w-full h-24 rounded-xl border border-dashed border-gray-300 bg-gray-50 items-center justify-center active:bg-gray-100"
            >
              <UploadCloud size={20} color="#9ca3af" />
              <Text className="text-[11px] text-gray-500 mt-1 font-medium">
                Tải ảnh chụp xe thực tế
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Section 3: Tiện nghi phương tiện */}
        <Text className="text-xs font-bold uppercase text-gray-400 mb-2 ml-1">
          Tiện nghi & Quy định trên xe
        </Text>
        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-5">
          <View className="flex-row flex-wrap gap-2">
            {AVAILABLE_COMFORTS.map((item) => {
              const active = selectedComforts.includes(item);
              return (
                <TouchableOpacity
                  key={item}
                  onPress={() => toggleComfort(item)}
                  className={`px-3 py-2 rounded-xl flex-row items-center border ${
                    active ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  {active && <Check size={13} color="#059669" className="mr-1.5" />}
                  <Text
                    className={`text-xs font-semibold ${
                      active ? 'text-emerald-700' : 'text-gray-700'
                    }`}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Section 4: Nộp Cà-vẹt xe (Giấy đăng ký) */}
        <Text className="text-xs font-bold uppercase text-gray-400 mb-2 ml-1">
          Giấy đăng ký xe (Cà-vẹt xe)
        </Text>
        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-10">
          <View className="flex-row items-center mb-1">
            <FileText size={18} color="#10b981" />
            <Text className="text-sm font-bold text-gray-900 ml-2">
              Xác minh quyền sở hữu / lưu hành
            </Text>
          </View>
          <Text className="text-xs text-gray-400 mb-3">
            Để đăng chuyến đi trên RouteShare, xe cần được kiểm duyệt giấy tờ cà-vẹt hợp lệ.
          </Text>

          <Text className="text-xs font-bold text-gray-700 mb-1">Số giấy đăng ký xe (Cà-vẹt)</Text>
          <TextInput
            value={registrationDocNumber}
            onChangeText={setRegistrationDocNumber}
            placeholder="Nhập số trên giấy đăng ký"
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-4"
          />

          <View className="flex-row space-x-3 mb-2">
            {/* Front Photo */}
            <View className="flex-1 mr-2">
              <Text className="text-xs font-semibold text-gray-600 mb-1.5">Mặt trước Cà-vẹt</Text>
              {regFrontUrl ? (
                <View key="reg-front-has-photo" className="relative">
                  <Image
                    source={{ uri: regFrontUrl }}
                    className="w-full h-24 rounded-xl bg-gray-100 border border-gray-200"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    onPress={handleUploadRegFront}
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
                    className="absolute bottom-1 right-1 px-2 py-1 rounded-md flex-row items-center"
                  >
                    <Camera size={11} color="#ffffff" />
                    <Text className="text-[10px] text-white ml-1 font-semibold">Đổi ảnh</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  key="reg-front-no-photo"
                  onPress={handleUploadRegFront}
                  disabled={isUploading}
                  className="w-full h-24 rounded-xl border border-dashed border-gray-300 bg-gray-50 items-center justify-center active:bg-gray-100"
                >
                  <UploadCloud size={20} color="#9ca3af" />
                  <Text className="text-[11px] text-gray-500 mt-1 font-medium">Tải mặt trước</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Back Photo */}
            <View className="flex-1">
              <Text className="text-xs font-semibold text-gray-600 mb-1.5">Mặt sau Cà-vẹt</Text>
              {regBackUrl ? (
                <View key="reg-back-has-photo" className="relative">
                  <Image
                    source={{ uri: regBackUrl }}
                    className="w-full h-24 rounded-xl bg-gray-100 border border-gray-200"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    onPress={handleUploadRegBack}
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
                    className="absolute bottom-1 right-1 px-2 py-1 rounded-md flex-row items-center"
                  >
                    <Camera size={11} color="#ffffff" />
                    <Text className="text-[10px] text-white ml-1 font-semibold">Đổi ảnh</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  key="reg-back-no-photo"
                  onPress={handleUploadRegBack}
                  disabled={isUploading}
                  className="w-full h-24 rounded-xl border border-dashed border-gray-300 bg-gray-50 items-center justify-center active:bg-gray-100"
                >
                  <UploadCloud size={20} color="#9ca3af" />
                  <Text className="text-[11px] text-gray-500 mt-1 font-medium">Tải mặt sau</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Submit CTA */}
      <View className="p-4 bg-white border-t border-gray-100 shadow-lg">
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={creating || submittingVerification || isUploading}
          className="bg-emerald-500 py-3.5 rounded-2xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600"
        >
          {creating || submittingVerification ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-white font-bold text-base">Hoàn tất đăng ký xe</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
