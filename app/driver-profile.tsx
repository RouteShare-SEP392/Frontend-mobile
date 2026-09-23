import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery, useMutation } from '@apollo/client/react';
import {
  ChevronLeft,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  Clock,
  UploadCloud,
  CheckCircle2,
  XCircle,
  FileText,
  Camera,
  ChevronDown,
  Info,
} from 'lucide-react-native';
import {
  GET_MY_DRIVER_PROFILE,
  DriverProfileData,
  DriverVerificationItem,
} from '@/graphql/queries/driver.queries';
import {
  REGISTER_DRIVER_PROFILE,
  SUBMIT_DRIVER_VERIFICATION,
} from '@/graphql/mutations/driver.mutations';
import { useAzureUpload } from '@/hooks/use-azure-upload';

const LICENSE_CLASSES = [
  { value: 'A1', label: 'Hạng A1 (Mô tô 2 bánh 50cc - 175cc)' },
  { value: 'A2', label: 'Hạng A2 (Mô tô 2 bánh trên 175cc)' },
  { value: 'B1', label: 'Hạng B1 (Ô tô số tự động đến 9 chỗ)' },
  { value: 'B2', label: 'Hạng B2 (Ô tô đến 9 chỗ, xe tải dưới 3.5T)' },
  { value: 'C', label: 'Hạng C (Xe tải trên 3.5T, ô tô đến 9 chỗ)' },
  { value: 'D', label: 'Hạng D (Ô tô chở người từ 10 - 30 chỗ)' },
  { value: 'E', label: 'Hạng E (Ô tô chở người trên 30 chỗ)' },
];

export default function DriverProfileScreen() {
  const router = useRouter();
  const { data, loading, error, refetch } = useQuery<{ myDriverProfile: DriverProfileData | null }>(
    GET_MY_DRIVER_PROFILE,
    { fetchPolicy: 'network-only' },
  );

  const [registerDriverProfile, { loading: registering }] = useMutation(REGISTER_DRIVER_PROFILE);
  const [submitDriverVerification, { loading: submittingVerification }] = useMutation(
    SUBMIT_DRIVER_VERIFICATION,
  );

  const { isUploading, uploadProgress, selectAndUpload } = useAzureUpload();

  // Registration state for initial driver profile
  const [bioInput, setBioInput] = useState('');
  const [experienceInput, setExperienceInput] = useState('1');

  // KYC CCCD state
  const [idNumber, setIdNumber] = useState('');
  const [idFrontUrl, setIdFrontUrl] = useState('');
  const [idBackUrl, setIdBackUrl] = useState('');

  // KYC GPLX state
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseClass, setLicenseClass] = useState('B2');
  const [licenseFrontUrl, setLicenseFrontUrl] = useState('');
  const [licenseBackUrl, setLicenseBackUrl] = useState('');
  const [showClassModal, setShowClassModal] = useState(false);

  const profile = data?.myDriverProfile;
  const verifications = profile?.verifications || [];

  const idCardVerification: DriverVerificationItem | undefined = verifications.find(
    (v) => v.type === 'IDENTITY_CARD',
  );
  const licenseVerification: DriverVerificationItem | undefined = verifications.find(
    (v) => v.type === 'DRIVER_LICENSE',
  );

  useEffect(() => {
    if (idCardVerification?.documentNumber && !idNumber) {
      setIdNumber(idCardVerification.documentNumber);
    }
  }, [idCardVerification?.documentNumber]);

  useEffect(() => {
    if (licenseVerification?.documentNumber && !licenseNumber) {
      setLicenseNumber(licenseVerification.documentNumber);
    }
    if (licenseVerification?.licenseClass) {
      setLicenseClass(licenseVerification.licenseClass);
    }
  }, [licenseVerification?.documentNumber, licenseVerification?.licenseClass]);

  const handleRegisterProfile = async () => {
    const exp = parseInt(experienceInput, 10);
    if (isNaN(exp) || exp < 0) {
      Alert.alert('Lỗi nhập liệu', 'Vui lòng nhập số năm kinh nghiệm hợp lệ (>= 0).');
      return;
    }

    try {
      await registerDriverProfile({
        variables: {
          input: {
            bio: bioInput.trim() || undefined,
            experienceYears: exp,
          },
        },
      });
      Alert.alert(
        'Thành công',
        'Đăng ký hồ sơ tài xế thành công! Vui lòng nộp xác thực CCCD và GPLX.',
      );
      refetch();
    } catch (err: any) {
      Alert.alert('Lỗi', err.message || 'Không thể tạo hồ sơ tài xế. Vui lòng thử lại.');
    }
  };

  const handleUploadIdFront = async () => {
    const res = await selectAndUpload('IDENTITY_CARD', 'Tải ảnh mặt trước CCCD');
    if (res) setIdFrontUrl(res.fileUrl);
  };

  const handleUploadIdBack = async () => {
    const res = await selectAndUpload('IDENTITY_CARD', 'Tải ảnh mặt sau CCCD');
    if (res) setIdBackUrl(res.fileUrl);
  };

  const handleSubmitIdCard = async () => {
    const docNum = idNumber.trim();
    if (!docNum || docNum.length < 9) {
      Alert.alert('Lỗi', 'Vui lòng nhập số CCCD hợp lệ (từ 9 - 12 chữ số).');
      return;
    }
    const front = idFrontUrl || idCardVerification?.frontPhotoUrl;
    if (!front) {
      Alert.alert('Thiếu ảnh', 'Vui lòng tải ảnh mặt trước CCCD.');
      return;
    }

    try {
      await submitDriverVerification({
        variables: {
          input: {
            type: 'IDENTITY_CARD',
            documentNumber: docNum,
            frontPhotoUrl: front,
            backPhotoUrl: idBackUrl || idCardVerification?.backPhotoUrl || undefined,
          },
        },
      });
      Alert.alert('Nộp thành công', 'Hồ sơ CCCD đã được gửi và đang chờ xét duyệt.');
      refetch();
    } catch (err: any) {
      Alert.alert('Lỗi nộp CCCD', err.message || 'Không thể gửi tài liệu CCCD.');
    }
  };

  const handleUploadLicenseFront = async () => {
    const res = await selectAndUpload('DRIVER_LICENSE', 'Tải ảnh mặt trước GPLX');
    if (res) setLicenseFrontUrl(res.fileUrl);
  };

  const handleUploadLicenseBack = async () => {
    const res = await selectAndUpload('DRIVER_LICENSE', 'Tải ảnh mặt sau GPLX');
    if (res) setLicenseBackUrl(res.fileUrl);
  };

  const handleSubmitLicense = async () => {
    const docNum = licenseNumber.trim();
    if (!docNum) {
      Alert.alert('Lỗi', 'Vui lòng nhập số Giấy phép lái xe.');
      return;
    }
    const front = licenseFrontUrl || licenseVerification?.frontPhotoUrl;
    if (!front) {
      Alert.alert('Thiếu ảnh', 'Vui lòng tải ảnh mặt trước Giấy phép lái xe.');
      return;
    }

    try {
      await submitDriverVerification({
        variables: {
          input: {
            type: 'DRIVER_LICENSE',
            licenseClass,
            documentNumber: docNum,
            frontPhotoUrl: front,
            backPhotoUrl: licenseBackUrl || licenseVerification?.backPhotoUrl || undefined,
          },
        },
      });
      Alert.alert('Nộp thành công', 'Hồ sơ Giấy phép lái xe đã được gửi và đang chờ xét duyệt.');
      refetch();
    } catch (err: any) {
      Alert.alert('Lỗi nộp GPLX', err.message || 'Không thể gửi GPLX.');
    }
  };

  const renderStatusBadge = (status?: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <View className="flex-row items-center bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <CheckCircle2 size={13} color="#059669" />
            <Text className="text-emerald-700 text-xs font-bold ml-1.5">Đã duyệt</Text>
          </View>
        );
      case 'PENDING':
        return (
          <View className="flex-row items-center bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            <Clock size={13} color="#d97706" />
            <Text className="text-amber-700 text-xs font-bold ml-1.5">Chờ xét duyệt</Text>
          </View>
        );
      case 'REJECTED':
        return (
          <View className="flex-row items-center bg-red-50 px-3 py-1 rounded-full border border-red-200">
            <XCircle size={13} color="#dc2626" />
            <Text className="text-red-700 text-xs font-bold ml-1.5">Bị từ chối</Text>
          </View>
        );
      default:
        return (
          <View className="flex-row items-center bg-gray-100 px-3 py-1 rounded-full">
            <Text className="text-gray-500 text-xs font-medium">Chưa nộp hồ sơ</Text>
          </View>
        );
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
        <Text className="text-lg font-bold text-gray-900 flex-1">Hồ sơ Tài xế & KYC</Text>
        <TouchableOpacity
          onPress={() => refetch()}
          className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center active:bg-gray-100"
        >
          {loading ? (
            <ActivityIndicator size="small" color="#10b981" />
          ) : (
            <RefreshCw size={18} color="#10b981" />
          )}
        </TouchableOpacity>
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
        {/* If no profile yet: Show Registration Card */}
        {!profile ? (
          <View key="no-profile-card" className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-6">
            <View className="w-12 h-12 rounded-2xl bg-emerald-100 items-center justify-center mb-3">
              <ShieldCheck size={26} color="#10b981" />
            </View>
            <Text className="text-lg font-bold text-gray-900">Đăng ký trở thành Tài xế</Text>
            <Text className="text-xs text-gray-500 mt-1 mb-4 leading-5">
              Bạn có lịch trình di chuyển định kỳ và muốn san sẻ chi phí xăng xe với hành khách cùng
              tuyến đường? Hãy hoàn tất đăng ký hồ sơ tài xế.
            </Text>

            <Text className="text-xs font-bold text-gray-700 mb-1">
              Số năm kinh nghiệm lái xe *
            </Text>
            <TextInput
              value={experienceInput}
              onChangeText={setExperienceInput}
              keyboardType="number-pad"
              placeholder="VD: 2"
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-3"
            />

            <Text className="text-xs font-bold text-gray-700 mb-1">Tiểu sử giới thiệu tài xế</Text>
            <TextInput
              value={bioInput}
              onChangeText={setBioInput}
              placeholder="Chia sẻ ngắn về thói quen lái xe an toàn, lịch trình quen thuộc..."
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-4 h-20"
            />

            <TouchableOpacity
              onPress={handleRegisterProfile}
              disabled={registering}
              className="bg-emerald-500 py-3.5 rounded-xl items-center justify-center shadow-md shadow-emerald-200 active:bg-emerald-600"
            >
              {registering ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-white font-bold text-sm">Tạo hồ sơ tài xế</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          /* Profile Exists: Show Status Overview Card */
          <View key="has-profile-card" className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-xs font-bold uppercase text-gray-400">Trạng thái tài xế</Text>
              {renderStatusBadge(profile.verificationStatus)}
            </View>

            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 rounded-full bg-emerald-100 items-center justify-center mr-3">
                <ShieldCheck size={20} color="#10b981" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-gray-900">
                  Kinh nghiệm: {profile.experienceYears} năm
                </Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  {profile.bio || 'Chưa cập nhật tiểu sử'}
                </Text>
              </View>
            </View>

            {profile.rejectionReason && (
              <View className="bg-red-50 p-3 rounded-xl border border-red-100 flex-row items-start mt-2">
                <AlertCircle size={16} color="#dc2626" className="mt-0.5" />
                <View className="ml-2 flex-1">
                  <Text className="text-xs font-bold text-red-800">Lý do từ chối:</Text>
                  <Text className="text-xs text-red-600 mt-0.5">{profile.rejectionReason}</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* ── Document 1: Căn cước công dân (IDENTITY_CARD) ── */}
        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-4">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <FileText size={18} color="#10b981" />
              <Text className="text-sm font-bold text-gray-900 ml-2">Căn cước công dân (CCCD)</Text>
            </View>
            {renderStatusBadge(idCardVerification?.status)}
          </View>
          <Text className="text-xs text-gray-400 mb-4">
            Yêu cầu ảnh chụp rõ 2 mặt, không mất góc, không bị lóa sáng.
          </Text>

          {idCardVerification?.rejectReason && (
            <View className="bg-red-50 p-3 rounded-xl border border-red-100 flex-row items-start mb-3">
              <AlertCircle size={15} color="#dc2626" />
              <Text className="text-xs text-red-600 ml-2 flex-1">
                Lý do từ chối: {idCardVerification.rejectReason}
              </Text>
            </View>
          )}

          <Text className="text-xs font-bold text-gray-700 mb-1">Số CCCD (12 chữ số) *</Text>
          <TextInput
            value={idNumber}
            onChangeText={setIdNumber}
            keyboardType="number-pad"
            placeholder="Nhập 12 chữ số CCCD"
            editable={idCardVerification?.status !== 'APPROVED'}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-4"
          />

          {/* Photo pair */}
          <View className="flex-row space-x-3 mb-4">
            {/* Front Photo */}
            <View className="flex-1 mr-2">
              <Text className="text-xs font-semibold text-gray-600 mb-1.5">Mặt trước</Text>
              {idFrontUrl || idCardVerification?.frontPhotoUrl ? (
                <View key="id-front-has-photo" className="relative">
                  <Image
                    source={{ uri: idFrontUrl || idCardVerification?.frontPhotoUrl }}
                    className="w-full h-24 rounded-xl bg-gray-100 border border-gray-200"
                    resizeMode="cover"
                  />
                  {idCardVerification?.status !== 'APPROVED' && (
                    <TouchableOpacity
                      onPress={handleUploadIdFront}
                      style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
                      className="absolute bottom-1 right-1 px-2 py-1 rounded-md flex-row items-center"
                    >
                      <Camera size={11} color="#ffffff" />
                      <Text className="text-[10px] text-white ml-1 font-semibold">Đổi ảnh</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <TouchableOpacity
                  key="id-front-no-photo"
                  onPress={handleUploadIdFront}
                  disabled={isUploading}
                  className="w-full h-24 rounded-xl border border-dashed border-gray-300 bg-gray-50 items-center justify-center active:bg-gray-100"
                >
                  <UploadCloud size={22} color="#9ca3af" />
                  <Text className="text-[11px] text-gray-500 mt-1 font-medium">
                    Tải ảnh mặt trước
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Back Photo */}
            <View className="flex-1">
              <Text className="text-xs font-semibold text-gray-600 mb-1.5">Mặt sau</Text>
              {idBackUrl || idCardVerification?.backPhotoUrl ? (
                <View key="id-back-has-photo" className="relative">
                  <Image
                    source={{ uri: (idBackUrl || idCardVerification?.backPhotoUrl) ?? undefined }}
                    className="w-full h-24 rounded-xl bg-gray-100 border border-gray-200"
                    resizeMode="cover"
                  />
                  {idCardVerification?.status !== 'APPROVED' && (
                    <TouchableOpacity
                      onPress={handleUploadIdBack}
                      style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
                      className="absolute bottom-1 right-1 px-2 py-1 rounded-md flex-row items-center"
                    >
                      <Camera size={11} color="#ffffff" />
                      <Text className="text-[10px] text-white ml-1 font-semibold">Đổi ảnh</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <TouchableOpacity
                  key="id-back-no-photo"
                  onPress={handleUploadIdBack}
                  disabled={isUploading}
                  className="w-full h-24 rounded-xl border border-dashed border-gray-300 bg-gray-50 items-center justify-center active:bg-gray-100"
                >
                  <UploadCloud size={22} color="#9ca3af" />
                  <Text className="text-[11px] text-gray-500 mt-1 font-medium">
                    Tải ảnh mặt sau
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {idCardVerification?.status !== 'APPROVED' && (
            <TouchableOpacity
              onPress={handleSubmitIdCard}
              disabled={submittingVerification || isUploading}
              className="bg-emerald-500 py-3 rounded-xl items-center justify-center active:bg-emerald-600"
            >
              {submittingVerification ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-xs">
                  {idCardVerification ? 'Cập nhật lại CCCD' : 'Nộp hồ sơ CCCD'}
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* ── Document 2: Giấy phép lái xe (DRIVER_LICENSE) ── */}
        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm mb-10">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <FileText size={18} color="#3b82f6" />
              <Text className="text-sm font-bold text-gray-900 ml-2">Giấy phép lái xe (GPLX)</Text>
            </View>
            {renderStatusBadge(licenseVerification?.status)}
          </View>
          <Text className="text-xs text-gray-400 mb-4">
            Bằng lái phù hợp với phương tiện đăng ký (xe máy: A1/A2, ô tô: B1/B2/C...).
          </Text>

          {licenseVerification?.rejectReason && (
            <View className="bg-red-50 p-3 rounded-xl border border-red-100 flex-row items-start mb-3">
              <AlertCircle size={15} color="#dc2626" />
              <Text className="text-xs text-red-600 ml-2 flex-1">
                Lý do từ chối: {licenseVerification.rejectReason}
              </Text>
            </View>
          )}

          {/* Hạng bằng lái xe */}
          <Text className="text-xs font-bold text-gray-700 mb-1">Hạng bằng lái xe *</Text>
          <TouchableOpacity
            onPress={() => {
              if (licenseVerification?.status !== 'APPROVED') setShowClassModal(true);
            }}
            disabled={licenseVerification?.status === 'APPROVED'}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 flex-row items-center justify-between mb-3"
          >
            <Text className="text-sm font-semibold text-gray-800">
              {licenseVerification?.licenseClass || licenseClass} -{' '}
              {LICENSE_CLASSES.find(
                (c) => c.value === (licenseVerification?.licenseClass || licenseClass),
              )
                ?.label.split('(')[1]
                ?.replace(')', '') || 'Hạng xe'}
            </Text>
            {licenseVerification?.status !== 'APPROVED' && (
              <ChevronDown size={18} color="#9ca3af" />
            )}
          </TouchableOpacity>

          {/* Số GPLX */}
          <Text className="text-xs font-bold text-gray-700 mb-1">Số Giấy phép lái xe *</Text>
          <TextInput
            value={licenseNumber}
            onChangeText={setLicenseNumber}
            keyboardType="number-pad"
            placeholder="Nhập số trên thẻ PET GPLX"
            editable={licenseVerification?.status !== 'APPROVED'}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 mb-4"
          />

          {/* Photo pair */}
          <View className="flex-row space-x-3 mb-4">
            {/* Front Photo */}
            <View className="flex-1 mr-2">
              <Text className="text-xs font-semibold text-gray-600 mb-1.5">Mặt trước GPLX</Text>
              {licenseFrontUrl || licenseVerification?.frontPhotoUrl ? (
                <View key="license-front-has-photo" className="relative">
                  <Image
                    source={{ uri: licenseFrontUrl || licenseVerification?.frontPhotoUrl }}
                    className="w-full h-24 rounded-xl bg-gray-100 border border-gray-200"
                    resizeMode="cover"
                  />
                  {licenseVerification?.status !== 'APPROVED' && (
                    <TouchableOpacity
                      onPress={handleUploadLicenseFront}
                      style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
                      className="absolute bottom-1 right-1 px-2 py-1 rounded-md flex-row items-center"
                    >
                      <Camera size={11} color="#ffffff" />
                      <Text className="text-[10px] text-white ml-1 font-semibold">Đổi ảnh</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <TouchableOpacity
                  key="license-front-no-photo"
                  onPress={handleUploadLicenseFront}
                  disabled={isUploading}
                  className="w-full h-24 rounded-xl border border-dashed border-gray-300 bg-gray-50 items-center justify-center active:bg-gray-100"
                >
                  <UploadCloud size={22} color="#9ca3af" />
                  <Text className="text-[11px] text-gray-500 mt-1 font-medium">
                    Tải ảnh mặt trước
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Back Photo */}
            <View className="flex-1">
              <Text className="text-xs font-semibold text-gray-600 mb-1.5">Mặt sau GPLX</Text>
              {licenseBackUrl || licenseVerification?.backPhotoUrl ? (
                <View key="license-back-has-photo" className="relative">
                  <Image
                    source={{
                      uri: (licenseBackUrl || licenseVerification?.backPhotoUrl) ?? undefined,
                    }}
                    className="w-full h-24 rounded-xl bg-gray-100 border border-gray-200"
                    resizeMode="cover"
                  />
                  {licenseVerification?.status !== 'APPROVED' && (
                    <TouchableOpacity
                      onPress={handleUploadLicenseBack}
                      style={{ backgroundColor: 'rgba(0, 0, 0, 0.65)' }}
                      className="absolute bottom-1 right-1 px-2 py-1 rounded-md flex-row items-center"
                    >
                      <Camera size={11} color="#ffffff" />
                      <Text className="text-[10px] text-white ml-1 font-semibold">Đổi ảnh</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <TouchableOpacity
                  key="license-back-no-photo"
                  onPress={handleUploadLicenseBack}
                  disabled={isUploading}
                  className="w-full h-24 rounded-xl border border-dashed border-gray-300 bg-gray-50 items-center justify-center active:bg-gray-100"
                >
                  <UploadCloud size={22} color="#9ca3af" />
                  <Text className="text-[11px] text-gray-500 mt-1 font-medium">
                    Tải ảnh mặt sau
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {licenseVerification?.status !== 'APPROVED' && (
            <TouchableOpacity
              onPress={handleSubmitLicense}
              disabled={submittingVerification || isUploading}
              className="bg-blue-600 py-3 rounded-xl items-center justify-center active:bg-blue-700"
            >
              {submittingVerification ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text className="text-white font-bold text-xs">
                  {licenseVerification ? 'Cập nhật lại GPLX' : 'Nộp hồ sơ GPLX'}
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* License Class Selection Modal */}
      <Modal visible={showClassModal} transparent animationType="fade">
        <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <View className="bg-white rounded-t-3xl p-5 max-h-[70%]">
            <Text className="text-base font-bold text-gray-900 mb-3">
              Chọn hạng giấy phép lái xe
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {LICENSE_CLASSES.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  onPress={() => {
                    setLicenseClass(item.value);
                    setShowClassModal(false);
                  }}
                  className={`p-3.5 rounded-xl mb-2 border ${
                    licenseClass === item.value
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-100 bg-gray-50'
                  }`}
                >
                  <Text
                    className={`font-semibold text-sm ${
                      licenseClass === item.value ? 'text-emerald-700' : 'text-gray-800'
                    }`}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setShowClassModal(false)}
              className="mt-3 bg-gray-100 py-3 rounded-xl items-center"
            >
              <Text className="font-semibold text-gray-700 text-sm">Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
