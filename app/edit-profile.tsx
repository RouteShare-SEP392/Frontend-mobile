import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import { Camera, UserRound } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { ScreenHeader } from '@/components/ui/screen-header';
import { DateOfBirthField } from '@/components/profile/date-of-birth-field';
import { useEditProfile } from '@/hooks/use-edit-profile';
import { FULL_NAME_MAX_LENGTH } from '@/lib/profile-form';
import { colors } from '@/theme/colors';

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
    toggleGender,
    dateOfBirth,
    setDateOfBirth,
    errors,
    isDirty,
    isUploading,
    uploadProgress,
    isSubmitting,
    handlePickAvatar,
    handleSave,
  } = useEditProfile();

  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const isImageFailed = Boolean(avatarUrl && failedAvatarUrl === avatarUrl);
  const canSave = isDirty && !isSubmitting && !isUploading;

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader
        title="Chỉnh sửa hồ sơ"
        right={
          <Pressable
            onPress={handleSave}
            disabled={!canSave}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSave }}
            className={`px-4 py-2 rounded-full mr-1 ${
              canSave ? 'bg-primary active:opacity-85' : 'bg-border-strong'
            }`}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text
                className={`font-semibold text-sm ${canSave ? 'text-on-primary' : 'text-muted'}`}
              >
                Lưu
              </Text>
            )}
          </Pressable>
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-5 pt-6"
          contentContainerClassName="pb-10"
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
                  className="w-28 h-28 rounded-full border-4 border-surface shadow-sm bg-surface-muted"
                />
              ) : (
                <View className="w-28 h-28 rounded-full bg-primary-soft items-center justify-center border-4 border-surface shadow-sm">
                  <Text className="text-primary text-3xl font-bold">{initials}</Text>
                </View>
              )}

              {/* Camera Action Overlay Button */}
              <Pressable
                onPress={() => {
                  setFailedAvatarUrl(null);
                  handlePickAvatar();
                }}
                disabled={isUploading || isSubmitting}
                accessibilityRole="button"
                accessibilityLabel="Chọn ảnh đại diện"
                className="absolute bottom-0 right-0 w-9 h-9 bg-primary rounded-full items-center justify-center border-2 border-surface shadow-md active:opacity-85"
              >
                {isUploading ? (
                  <ActivityIndicator size="small" color={colors.onPrimary} />
                ) : (
                  <Icon icon={Camera} size="md" tone="on-primary" />
                )}
              </Pressable>
            </View>

            {uploadProgress ? (
              <Text className="text-xs text-primary font-medium mt-2">{uploadProgress}</Text>
            ) : (
              <Pressable
                onPress={() => {
                  setFailedAvatarUrl(null);
                  handlePickAvatar();
                }}
                disabled={isUploading || isSubmitting}
                accessibilityRole="button"
                className="mt-2.5 py-1 px-3"
              >
                <Text className="text-xs font-semibold text-primary">
                  {isUploading ? 'Đang tải ảnh...' : 'Thay đổi ảnh đại diện'}
                </Text>
              </Pressable>
            )}
          </View>

          {/* Form Fields Section */}
          <View className="space-y-4">
            {/* Full Name */}
            <View>
              <Text className="text-xs font-bold uppercase text-muted mb-1.5 ml-1">
                Họ và tên <Text className="text-danger">*</Text>
              </Text>
              <View className="flex-row items-center bg-surface rounded-2xl border border-border px-4 py-3.5 shadow-sm">
                <Icon icon={UserRound} size="md" tone="muted" />
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Nhập họ và tên của bạn"
                  placeholderTextColor={colors.textSubtle}
                  maxLength={FULL_NAME_MAX_LENGTH}
                  className="flex-1 ml-3 text-ink text-sm font-medium"
                />
              </View>
              {errors.fullName ? (
                <Text className="text-xs text-danger mt-1.5 ml-1">{errors.fullName}</Text>
              ) : null}
            </View>

            {/* Date of Birth */}
            <View className="mt-4">
              <Text className="text-xs font-bold uppercase text-muted mb-1.5 ml-1">Ngày sinh</Text>
              <DateOfBirthField value={dateOfBirth} onChange={setDateOfBirth} />
              {errors.dateOfBirth ? (
                <Text className="text-xs text-danger mt-1.5 ml-1">{errors.dateOfBirth}</Text>
              ) : null}
            </View>

            {/* Gender Selection */}
            <View className="mt-4">
              <Text className="text-xs font-bold uppercase text-muted mb-1.5 ml-1">Giới tính</Text>
              <View className="flex-row space-x-3">
                {GENDER_OPTIONS.map((opt) => {
                  const isSelected = gender === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => toggleGender(opt.value)}
                      accessibilityRole="button"
                      className={`flex-1 flex-row items-center justify-center py-3 rounded-2xl border ${
                        isSelected
                          ? 'bg-primary-soft border-primary'
                          : 'bg-surface border-border shadow-sm'
                      }`}
                    >
                      {isSelected && (
                        <View className="mr-1.5">
                          <Icon icon={Check} size="xs" tone="primary" />
                        </View>
                      )}
                      <Text
                        className={`text-sm font-medium ${
                          isSelected ? 'text-primary font-bold' : 'text-ink'
                        }`}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Bio */}
            <View className="mt-4">
              <View className="flex-row items-center justify-between mb-1.5 ml-1">
                <Text className="text-xs font-bold uppercase text-muted">Tiểu sử</Text>
                <Text className="text-xs text-muted">{bio.length}/500</Text>
              </View>
              <View className="bg-surface rounded-2xl border border-border p-4 shadow-sm">
                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Giới thiệu đôi nét về bản thân, phong cách đi xe hoặc sở thích..."
                  placeholderTextColor={colors.textSubtle}
                  multiline
                  numberOfLines={4}
                  maxLength={500}
                  textAlignVertical="top"
                  className="text-ink text-sm font-normal min-h-[90px]"
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
