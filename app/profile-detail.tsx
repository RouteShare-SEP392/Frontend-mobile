import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Mail,
  Phone,
  UserRound,
  Calendar,
  Info,
  RefreshCw,
  Sparkles,
  PenLine,
} from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useProfile } from '@/hooks/use-profile';
import { formatDateOfBirth } from '@/lib/profile-form';
import { colors } from '@/theme/colors';

const GENDER_LABELS: Record<string, string> = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác',
};

export default function ProfileDetailScreen() {
  const router = useRouter();
  const [failedAvatarUrl, setFailedAvatarUrl] = React.useState<string | null>(null);
  const {
    dbUser,
    profile,
    fullName,
    email,
    phone,
    avatarUrl,
    initials,
    roleLabel,
    statusLabel,
    loading,
    refetch,
  } = useProfile();

  const isImageFailed = Boolean(avatarUrl && failedAvatarUrl === avatarUrl);

  const formattedCreatedAt = dbUser?.createdAt
    ? new Date(dbUser.createdAt).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : 'Mới tham gia';

  const formattedDob = formatDateOfBirth(profile?.dateOfBirth) ?? 'Chưa cập nhật';

  const formattedGender = profile?.gender
    ? GENDER_LABELS[profile.gender] || profile.gender
    : 'Chưa cập nhật';

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader
        title="Thông tin cá nhân"
        right={
          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={() => router.push('/edit-profile')}
              accessibilityRole="button"
              accessibilityLabel="Chỉnh sửa hồ sơ"
              className="w-10 h-10 rounded-full bg-surface-muted items-center justify-center mr-1 active:opacity-80"
            >
              <Icon icon={PenLine} size="md" tone="primary" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setFailedAvatarUrl(null);
                refetch();
              }}
              accessibilityRole="button"
              accessibilityLabel="Làm mới"
              className="w-10 h-10 rounded-full bg-surface-muted items-center justify-center active:opacity-80"
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Icon icon={RefreshCw} size="md" tone="primary" />
              )}
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        {/* Avatar & Core Identity */}
        <View className="bg-surface rounded-3xl p-6 items-center border border-border shadow-sm mb-4">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/edit-profile')}
            className="items-center"
          >
            {avatarUrl && !isImageFailed ? (
              <Image
                key={avatarUrl}
                source={{ uri: avatarUrl }}
                onError={() => setFailedAvatarUrl(avatarUrl)}
                className="w-24 h-24 rounded-full border-4 border-primary-soft mb-3 bg-surface-muted"
              />
            ) : (
              <View className="w-24 h-24 rounded-full bg-primary-soft items-center justify-center border-4 border-primary-soft mb-3">
                <Text className="text-primary text-3xl font-bold">{initials}</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text className="text-xl font-bold text-ink text-center">{fullName}</Text>

          <View className="flex-row items-center mt-2 space-x-2">
            <View className="bg-primary-soft px-3 py-1 rounded-full">
              <Text className="text-primary text-xs font-semibold">{roleLabel}</Text>
            </View>
            <View className="bg-info-soft px-3 py-1 rounded-full ml-2">
              <Text className="text-info text-xs font-semibold">{statusLabel}</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/edit-profile')}
            className="mt-4 px-4 py-2 bg-primary-soft rounded-full flex-row items-center active:opacity-80"
          >
            <Icon icon={PenLine} size="xs" tone="primary" />
            <Text className="text-xs font-semibold text-primary ml-1.5">Chỉnh sửa hồ sơ</Text>
          </TouchableOpacity>
        </View>

        {/* Section 1: Thông tin liên hệ */}
        <Text className="text-xs font-bold uppercase text-muted mb-2 ml-1">
          Thông tin liên hệ & Đăng nhập
        </Text>
        <View className="bg-surface rounded-2xl border border-border overflow-hidden shadow-sm mb-4">
          <View className="flex-row items-center p-4 border-b border-border">
            <View className="w-9 h-9 rounded-xl bg-surface-muted items-center justify-center mr-3">
              <Icon icon={Mail} size="md" tone="muted" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-muted">Địa chỉ Email</Text>
              <Text className="text-sm font-semibold text-ink mt-0.5">{email}</Text>
            </View>
          </View>

          <View className="flex-row items-center p-4 border-b border-border">
            <View className="w-9 h-9 rounded-xl bg-surface-muted items-center justify-center mr-3">
              <Icon icon={Phone} size="md" tone="muted" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-muted">Số điện thoại</Text>
              <Text className="text-sm font-semibold text-ink mt-0.5">{phone}</Text>
            </View>
          </View>

          <View className="flex-row items-center p-4">
            <View className="w-9 h-9 rounded-xl bg-surface-muted items-center justify-center mr-3">
              <Icon icon={UserRound} size="md" tone="muted" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-muted">Vai trò trong hệ thống</Text>
              <Text className="text-sm font-semibold text-ink mt-0.5">{roleLabel}</Text>
            </View>
          </View>
        </View>

        {/* Section 2: Hồ sơ chi tiết từ PostgreSQL */}
        <Text className="text-xs font-bold uppercase text-muted mb-2 ml-1">Hồ sơ cá nhân</Text>
        <View className="bg-surface rounded-2xl border border-border overflow-hidden shadow-sm mb-4">
          <View className="flex-row items-center p-4 border-b border-border">
            <View className="w-9 h-9 rounded-xl bg-surface-muted items-center justify-center mr-3">
              <Icon icon={Calendar} size="md" tone="muted" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-muted">Ngày sinh</Text>
              <Text className="text-sm font-semibold text-ink mt-0.5">{formattedDob}</Text>
            </View>
          </View>

          <View className="flex-row items-center p-4 border-b border-border">
            <View className="w-9 h-9 rounded-xl bg-surface-muted items-center justify-center mr-3">
              <Icon icon={Sparkles} size="md" tone="muted" />
            </View>
            <View className="flex-1">
              <Text className="text-xs text-muted">Giới tính</Text>
              <Text className="text-sm font-semibold text-ink mt-0.5">{formattedGender}</Text>
            </View>
          </View>

          <View className="p-4">
            <View className="flex-row items-center mb-1">
              <Icon icon={Info} size="sm" tone="muted" />
              <Text className="text-xs text-muted ml-1.5">Tiểu sử</Text>
            </View>
            <Text className="text-sm text-ink leading-5 mt-1">
              {profile?.bio || 'Chưa có tiểu sử giới thiệu bản thân.'}
            </Text>
          </View>
        </View>

        {/* Section 3: Tài khoản */}
        <View className="bg-surface rounded-2xl border border-border p-4 shadow-sm mb-10">
          <View className="flex-row justify-between items-center py-1">
            <Text className="text-xs text-muted">Ngày tham gia</Text>
            <Text className="text-xs font-semibold text-ink">{formattedCreatedAt}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
