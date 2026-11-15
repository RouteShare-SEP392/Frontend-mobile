import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { ProfileMenuRow, ProfileMenuSection } from '@/components/profile/profile-menu';
import { ProfileRatingSummary } from '@/components/profile/profile-rating-summary';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Heart, Star } from '@/components/ui/solid-icons';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { useProfile } from '@/hooks/use-profile';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { colors } from '@/theme/colors';

export default function ProfileScreen() {
  const router = useRouter();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const {
    ratingUser,
    fullName,
    phone,
    avatarUrl,
    initials,
    isSendingTest,
    handleSignOut,
    handleTestNotification,
  } = useProfile();
  const isDriverApproved = useIsDriverApproved();

  const isImageFailed = Boolean(avatarUrl && failedAvatarUrl === avatarUrl);

  return (
    <Screen scroll bottomInset={false} contentClassName="p-4 pb-8">
      <Pressable
        onPress={() => router.push('/profile-detail')}
        accessibilityRole="button"
        accessibilityLabel="Xem hồ sơ cá nhân"
        className="bg-surface rounded-2xl p-4 border border-border flex-row items-center active:bg-surface-muted"
      >
        {avatarUrl && !isImageFailed ? (
          <Image
            key={avatarUrl}
            source={{ uri: avatarUrl }}
            onError={() => setFailedAvatarUrl(avatarUrl)}
            className="w-16 h-16 rounded-full bg-surface-muted"
          />
        ) : (
          <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center">
            <Text className="text-primary text-xl font-bold">{initials}</Text>
          </View>
        )}
        <View className="ml-3.5 flex-1">
          <Text className="text-xl font-bold text-ink" numberOfLines={1}>
            {fullName}
          </Text>
          <Text className="text-sm text-muted mt-0.5">{phone}</Text>
          <ProfileRatingSummary user={ratingUser} showDriver={isDriverApproved} />
        </View>
        <Icon icon={ChevronRight} size="md" tone="subtle" />
      </Pressable>

      <ProfileMenuSection title="Hoạt động">
        <ProfileMenuRow
          glyph="history"
          color="green"
          label="Lịch sử chuyến đi"
          onPress={() => router.push('/trip-history')}
        />
        <ProfileMenuRow
          glyph="calendar"
          color="blue"
          label="Chuyến định kỳ"
          onPress={() => router.push('/recurring-trips')}
        />
        <ProfileMenuRow
          Icon={Star}
          color="amber"
          label="Đánh giá của tôi"
          onPress={() => router.push('/my-reviews')}
        />
        <ProfileMenuRow
          glyph="wallet"
          color="violet"
          label="Ví"
          onPress={() => router.push('/wallet-detail')}
          last
        />
      </ProfileMenuSection>

      <ProfileMenuSection title="Tài xế">
        <ProfileMenuRow
          glyph="idcard"
          color="orange"
          label={isDriverApproved ? 'Hồ sơ tài xế' : 'Trở thành tài xế'}
          hint={
            isDriverApproved
              ? 'Giấy tờ, phương tiện và trạng thái duyệt'
              : 'Chia sẻ ghế trống, san sẻ chi phí xăng xe'
          }
          onPress={() => router.push('/driver-onboarding')}
          last={!isDriverApproved}
        />
        {isDriverApproved ? (
          <ProfileMenuRow
            Icon={Heart}
            color="red"
            label="Khách quen"
            onPress={() => router.push('/repeat-passengers')}
            last
          />
        ) : null}
      </ProfileMenuSection>

      {/* ── Safety ── */}
      <ProfileMenuSection title="An toàn">
        <ProfileMenuRow
          glyph="phone"
          label="Liên hệ khẩn cấp"
          hint="Người được gọi khi bạn bấm SOS"
          tone="danger"
          onPress={() => router.push('/emergency-contacts')}
          last={!__DEV__}
        />
        {/* Dev-only: push-notification smoke test, never shown to real users. */}
        {__DEV__ && (
          <Pressable
            onPress={handleTestNotification}
            disabled={isSendingTest}
            className="flex-row items-center px-4 min-h-14 py-3 active:bg-canvas"
          >
            <View className="w-9 h-9 items-center justify-center">
              <UberGlyph name="bell" size={20} tone="info" />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-sm font-semibold text-ink">Thử nghiệm thông báo FCM</Text>
              <Text className="text-xs text-muted mt-0.5">
                {isSendingTest
                  ? 'Đang gửi thông báo...'
                  : 'Bắn thông báo thử nghiệm về máy ảo/thiết bị này'}
              </Text>
            </View>
            {isSendingTest ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <View className="bg-primary-soft px-2.5 py-1 rounded-full border border-primary-border">
                <Text className="text-primary text-xs font-bold">Bắn test 🚀</Text>
              </View>
            )}
          </Pressable>
        )}
      </ProfileMenuSection>

      <Pressable
        onPress={handleSignOut}
        accessibilityRole="button"
        accessibilityLabel="Đăng xuất"
        className="mt-6 min-h-12 flex-row items-center justify-center rounded-2xl bg-surface border border-border active:bg-danger-soft"
      >
        <UberGlyph name="logout" size={18} tone="danger" />
        <Text className="text-danger font-bold text-sm ml-2">Đăng xuất</Text>
      </Pressable>
    </Screen>
  );
}
