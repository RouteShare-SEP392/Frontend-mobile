import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { ProfileMenuRow, ProfileMenuSection } from '@/components/profile/profile-menu';
import { ProfileRatingSummary } from '@/components/profile/profile-rating-summary';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Star } from '@/components/ui/solid-icons';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { useProfile } from '@/hooks/use-profile';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { AssistantMark } from '@/components/assistant/assistant-mark';

export default function ProfileScreen() {
  const router = useRouter();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const { ratingUser, fullName, phone, avatarUrl, initials, handleSignOut } = useProfile();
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
        <Pressable
          onPress={() => router.push('/assistant')}
          accessibilityRole="button"
          accessibilityLabel="Mở trợ lý AI"
          className="min-h-12 flex-row items-center gap-3 border-b border-border px-4 py-2 active:bg-surface-muted"
        >
          <AssistantMark />
          <Text className="flex-1 text-base text-ink">Trợ lý AI</Text>
          <Icon icon={ChevronRight} size="md" tone="subtle" />
        </Pressable>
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
          onPress={() => router.push('/driver-onboarding')}
          last={!isDriverApproved}
        />
        {isDriverApproved ? (
          <ProfileMenuRow
            glyph="users"
            color="blue"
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
          tone="danger"
          onPress={() => router.push('/emergency-contacts')}
          last
        />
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
