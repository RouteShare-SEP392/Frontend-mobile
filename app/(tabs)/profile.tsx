import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useQuery } from '@apollo/client/react';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { ChevronRight } from 'lucide-react-native';
import { Star, Heart } from '@/components/ui/solid-icons';
import { Icon } from '@/components/ui/icon';
import { UberGlyph } from '@/components/ui/uber-glyph';
import { ProfileRatingSummary } from '@/components/profile/profile-rating-summary';
import { useProfile } from '@/hooks/use-profile';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { colors } from '@/theme/colors';

export default function ProfileScreen() {
  const router = useRouter();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const { user, fullName, phone, avatarUrl, initials, handleSignOut } = useProfile();
  const isDriverApproved = useIsDriverApproved();
  const visible = useScreenVisible();
  const ratings = useQuery<MeQueryResult>(ME_QUERY, {
    skip: !visible || !user?.id,
    fetchPolicy: 'cache-and-network',
  });
  const ratingUser = ratings.data?.me?.id === user?.id ? ratings.data?.me : user;

  const isImageFailed = Boolean(avatarUrl && failedAvatarUrl === avatarUrl);

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Profile summary ── */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => router.push('/profile-detail')}
          accessibilityRole="button"
          accessibilityLabel="Xem hồ sơ cá nhân"
          className="bg-surface rounded-2xl p-4 border border-border flex-row items-center"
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
        </TouchableOpacity>

        {/* ── Activity ── */}
        <ProfileMenuSection title="Hoạt động">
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
            label="Ví"
            onPress={() => router.push('/wallet-detail')}
            last
          />
        </ProfileMenuSection>

        {/* ── Driver ── */}
        <ProfileMenuSection title="Tài xế">
          <ProfileMenuRow
            glyph="idcard"
            label={isDriverApproved ? 'Hồ sơ tài xế' : 'Trở thành tài xế'}
            hint={
              isDriverApproved
                ? 'Giấy tờ, phương tiện và trạng thái duyệt'
                : 'Chia sẻ ghế trống, san sẻ chi phí xăng xe'
            }
            onPress={() => router.push('/driver-onboarding')}
            last={!isDriverApproved}
          />
          {isDriverApproved && (
            <ProfileMenuRow
              Icon={Heart}
              label="Khách quen"
              onPress={() => router.push('/repeat-passengers')}
              last
            />
          )}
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
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleTestNotification}
              disabled={isSendingTest}
              className="flex-row items-center px-4 min-h-14 py-3 active:bg-canvas"
            >
              <View className="w-9 h-9 rounded-xl bg-surface-muted items-center justify-center">
                <UberGlyph name="bell" size={20} tone="primary" />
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
            </TouchableOpacity>
          )}
        </ProfileMenuSection>
        accessibilityRole="button"
        accessibilityLabel="Liên hệ khẩn cấp"
        className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
          >
        <View className="w-8 items-center mr-2">
          <Phone size={20} color="#dc2626" />
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-ink">Liên hệ khẩn cấp</Text>
          <Text className="text-xs text-muted mt-0.5">Người được báo khi bạn bấm SOS</Text>
        </View>
        <ChevronRight size={18} color="#9ca3af" />
      </TouchableOpacity>

      {/* Hồ sơ Tài xế & KYC */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => router.push('/driver-profile')}
        className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
      >
        <View className="w-9 h-9 rounded-xl bg-surface-muted items-center justify-center">
          <UberGlyph name="bell" size={20} tone="primary" />
        </View>
        <View className="flex-1 ml-3">
          <Text className="text-sm font-semibold text-ink">Thử nghiệm thông báo FCM</Text>
          <Text className="text-xs text-muted mt-0.5">
            {isDriverApproved
              ? 'Giấy tờ, phương tiện & trạng thái duyệt'
              : 'Chia sẻ ghế trống, san sẻ chi phí xăng xe'}
          </Text>
        </View>
        {isSendingTest ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
              <View className="bg-primary-soft px-2.5 py-1 rounded-full border border-primary-border">
                <Text className="text-primary text-xs font-bold">Bắn test 🚀</Text>
              </View>
              <Text className="flex-1 text-sm font-semibold text-ink">Khách quen</Text>
              <ChevronRight size={18} color="#9ca3af" />
            </TouchableOpacity>
          )}
      {/* Phương tiện của tôi */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => router.push('/vehicles')}
        className="flex-row items-center p-4 active:bg-canvas"
      >
        <View className="w-8 items-center mr-2">
          <Car size={20} color="#3b82f6" />
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-ink">Phương tiện của tôi</Text>
          <Text className="text-xs text-muted mt-0.5">Quản lý ô tô, xe máy & Cà-vẹt xe</Text>
        </View>
        <ChevronRight size={18} color="#9ca3af" />
      </TouchableOpacity>
    </View>

        {/* ── 3. Sign Out Button ── */ }
  <TouchableOpacity
    onPress={handleSignOut}
    activeOpacity={0.7}
    accessibilityRole="button"
    accessibilityLabel="Đăng xuất"
    className="mt-6 min-h-12 flex-row items-center justify-center rounded-2xl bg-surface border border-border active:bg-danger-soft"
  >
    <UberGlyph name="logout" size={18} tone="danger" />
    <Text className="text-danger font-bold text-sm ml-2">Đăng xuất</Text>
  </TouchableOpacity>
      </ScrollView >
    </SafeAreaView >
  );
}
