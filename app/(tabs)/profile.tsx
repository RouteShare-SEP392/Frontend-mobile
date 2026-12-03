import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronRight, Headset, ShieldAlert } from 'lucide-react-native';
import { AssistantMark } from '@/components/assistant/assistant-mark';
import { ProfileMenuRow, ProfileMenuSection } from '@/components/profile/profile-menu';
import { ProfileRatingSummary } from '@/components/profile/profile-rating-summary';
import { ProfileWash } from '@/components/profile/profile-wash';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Star } from '@/components/ui/solid-icons';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { useProfile } from '@/hooks/use-profile';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { useWalletOverview } from '@/hooks/use-wallet-detail';
import { formatRecordedVnd } from '@/lib/cost-estimate';

export default function ProfileScreen() {
  const router = useRouter();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const { ratingUser, fullName, phone, avatarUrl, initials, handleSignOut } = useProfile();
  const isDriverApproved = useIsDriverApproved();
  const { wallet, walletQuery } = useWalletOverview();
  const { refetch } = walletQuery;
  useFocusEffect(
    React.useCallback(() => {
      void refetch().catch(() => {});
    }, [refetch]),
  );

  const isImageFailed = Boolean(avatarUrl && failedAvatarUrl === avatarUrl);

  return (
    <Screen scroll background="canvas" bottomInset={false} contentClassName="pb-8">
      <View className="relative mb-5">
        <ProfileWash />
        <Pressable
          onPress={() => router.push('/profile-detail')}
          accessibilityRole="button"
          accessibilityLabel="Xem hồ sơ cá nhân"
          className="flex-row items-center px-5 pb-6 pt-7 active:opacity-70"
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
            <View className="flex-row items-center gap-1.5">
              <Text className="shrink text-2xl font-bold text-ink" numberOfLines={2}>
                {fullName}
              </Text>
              <Icon icon={ChevronRight} size="sm" tone="muted" />
            </View>
            <Text className="text-sm text-muted mt-0.5">{phone}</Text>
            <ProfileRatingSummary user={ratingUser} showDriver={isDriverApproved} />
          </View>
        </Pressable>
      </View>

      <View className="px-5">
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
            Icon={ShieldAlert}
            label="Lịch sử vi phạm"
            onPress={() => router.push('/conduct-history')}
          />
          <ProfileMenuRow
            Icon={Headset}
            label="Yêu cầu hỗ trợ"
            onPress={() => router.push('/support-cases')}
          />
          <ProfileMenuRow
            glyph="history"
            label="Lịch sử chuyến đi"
            onPress={() => router.push('/trip-history')}
          />
          <ProfileMenuRow
            glyph="calendar"
            label="Chuyến định kỳ"
            onPress={() => router.push('/recurring-trips')}
          />
          <ProfileMenuRow
            Icon={Star}
            label="Đánh giá của tôi"
            onPress={() => router.push('/my-reviews')}
          />
          <ProfileMenuRow
            glyph="wallet"
            label={
              wallet ? `Ví · ${formatRecordedVnd(Number(wallet.availableVnd))} khả dụng` : 'Ví'
            }
            onPress={() => router.push('/wallet-detail')}
          />
        </ProfileMenuSection>

        <ProfileMenuSection title="Tài xế">
          {isDriverApproved ? (
            <ProfileMenuRow
              glyph="history"
              label="Báo cáo thu chi"
              onPress={() => router.push('/driver-fee-report')}
            />
          ) : null}
          <ProfileMenuRow
            glyph="idcard"
            label={isDriverApproved ? 'Hồ sơ tài xế' : 'Trở thành tài xế'}
            onPress={() => router.push('/driver-onboarding')}
          />
          {isDriverApproved ? (
            <ProfileMenuRow
              glyph="users"
              label="Khách quen"
              onPress={() => router.push('/repeat-passengers')}
            />
          ) : null}
        </ProfileMenuSection>

        <Pressable
          onPress={handleSignOut}
          accessibilityRole="button"
          accessibilityLabel="Đăng xuất"
          className="min-h-12 flex-row items-center gap-3 rounded-xl py-2.5 active:bg-surface-muted"
        >
          <View className="w-7 items-center justify-center">
            <UberGlyph name="logout" size={18} tone="muted" />
          </View>
          <Text className="text-sm font-medium text-muted">Đăng xuất</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
