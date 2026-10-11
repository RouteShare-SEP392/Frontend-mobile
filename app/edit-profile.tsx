import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Camera,
  User as UserIcon,
  Calendar as CalendarIcon,
  Check,
} from 'lucide-react-native';
import { useEditProfile } from '@/hooks/use-edit-profile';

const GENDER_OPTIONS: { label: string; value: 'MALE' | 'FEMALE' | 'OTHER' }[] = [
  { label: 'Nam', value: 'MALE' },
  { label: 'Nữ', value: 'FEMALE' },
  { label: 'Khác', value: 'OTHER' },
];

export default function EditProfileScreen() {
  const {
    fullName,
    setFullName,
    avatarUrl,
    initials,
    bio,
    setBio,
    gender,
    setGender,
    dateOfBirth,
    setDateOfBirth,
    isUploading,
    uploadProgress,
    isSubmitting,
    handlePickAvatar,
    handleSave,
    goBack,
  } = useEditProfile();

  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const isImageFailed = Boolean(avatarUrl && failedAvatarUrl === avatarUrl);

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      {/* Top Navigation Bar */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={goBack}
          className="w-10 h-10 rounded-full bg-canvas items-center justify-center active:bg-gray-100"
        >
          <ChevronLeft size={22} color="#1A1F1C" />
        </TouchableOpacity>

        <Text className="text-lg font-bold text-ink">Chỉnh sửa hồ sơ</Text>

        <TouchableOpacity
          onPress={handleSave}
          disabled={isSubmitting || isUploading}
          className={`px-4 py-2 rounded-full ${
            isSubmitting || isUploading ? 'bg-gray-200' : 'bg-brand-700 active:bg-brand-900'
          }`}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text className="text-white font-semibold text-sm">Lưu</Text>
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-5 pt-6"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar Section with Upload Overlay */}
          <View className="items-center mb-6">
            <View className="relative">
              {avatarUrl && !isImageFailed ? (
                <Image
                  key={avatarUrl}
                  source={{ uri: avatarUrl }}
                  onError={() => setFailedAvatarUrl(avatarUrl)}
                  className="w-28 h-28 rounded-full border-4 border-white shadow-sm bg-gray-100"
                />
              ) : (
                <View className="w-28 h-28 rounded-full bg-brand-50 items-center justify-center border-4 border-white shadow-sm">
                  <Text className="text-brand-900 text-3xl font-bold">{initials}</Text>
                </View>
              )}

              {/* Camera Action Overlay Button */}
              <TouchableOpacity
                onPress={() => {
                  setFailedAvatarUrl(null);
                  handlePickAvatar();
                }}
                disabled={isUploading || isSubmitting}
                activeOpacity={0.8}
                className="absolute bottom-0 right-0 w-9 h-9 bg-brand-700 rounded-full items-center justify-center border-2 border-white shadow-md active:bg-brand-900"
              >
                {isUploading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Camera size={18} color="#FFFFFF" />
                )}
              </TouchableOpacity>
            </View>

            {uploadProgress ? (
              <Text className="text-xs text-brand-700 font-medium mt-2">{uploadProgress}</Text>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setFailedAvatarUrl(null);
                  handlePickAvatar();
                }}
                disabled={isUploading || isSubmitting}
                className="mt-2.5 py-1 px-3"
              >
                <Text className="text-xs font-semibold text-brand-700">
                  {isUploading ? 'Đang tải ảnh...' : 'Thay đổi ảnh đại diện'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Form Fields Section */}
          <View className="space-y-4">
            {/* Full Name */}
            <View>
              <Text className="text-xs font-bold uppercase text-muted mb-1.5 ml-1">
                Họ và tên <Text className="text-red-500">*</Text>
              </Text>
              <View className="flex-row items-center bg-white rounded-2xl border border-gray-100 px-4 py-3.5 shadow-sm">
                <UserIcon size={18} color="#5B6660" />
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Nhập họ và tên của bạn"
                  placeholderTextColor="#9CA3AF"
                  className="flex-1 ml-3 text-ink text-sm font-medium"
                />
              </View>
            </View>

            {/* Date of Birth */}
            <View className="mt-4">
              <Text className="text-xs font-bold uppercase text-muted mb-1.5 ml-1">
                Ngày sinh (YYYY-MM-DD)
              </Text>
              <View className="flex-row items-center bg-white rounded-2xl border border-gray-100 px-4 py-3.5 shadow-sm">
                <CalendarIcon size={18} color="#5B6660" />
                <TextInput
                  value={dateOfBirth}
                  onChangeText={setDateOfBirth}
                  placeholder="VD: 1998-05-20"
                  placeholderTextColor="#9CA3AF"
                  className="flex-1 ml-3 text-ink text-sm font-medium"
                  maxLength={10}
                />
              </View>
            </View>

            {/* Gender Selection */}
            <View className="mt-4">
              <Text className="text-xs font-bold uppercase text-muted mb-1.5 ml-1">Giới tính</Text>
              <View className="flex-row space-x-3">
                {GENDER_OPTIONS.map((opt) => {
                  const isSelected = gender === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      onPress={() => setGender(opt.value)}
                      activeOpacity={0.7}
                      className={`flex-1 flex-row items-center justify-center py-3 rounded-2xl border ${
                        isSelected
                          ? 'bg-brand-50 border-brand-700'
                          : 'bg-white border-gray-100 shadow-sm'
                      }`}
                    >
                      {isSelected && (
                        <View className="mr-1.5">
                          <Check size={14} color="#1F5C45" />
                        </View>
                      )}
                      <Text
                        className={`text-sm font-medium ${
                          isSelected ? 'text-brand-900 font-bold' : 'text-ink'
                        }`}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Bio */}
            <View className="mt-4">
              <View className="flex-row items-center justify-between mb-1.5 ml-1">
                <Text className="text-xs font-bold uppercase text-muted">Tiểu sử (Bio)</Text>
                <Text className="text-xs text-muted">{bio.length}/500</Text>
              </View>
              <View className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Giới thiệu đôi nét về bản thân, phong cách đi xe hoặc sở thích..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={4}
                  maxLength={500}
                  textAlignVertical="top"
                  className="text-ink text-sm font-normal min-h-[90px]"
                />
              </View>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSave}
            disabled={isSubmitting || isUploading}
            activeOpacity={0.8}
            className={`mt-8 mb-10 py-4 rounded-2xl items-center justify-center shadow-sm ${
              isSubmitting || isUploading ? 'bg-gray-300' : 'bg-brand-700 active:bg-brand-900'
            }`}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-white font-bold text-base">Lưu thay đổi</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
