import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@apollo/client/react';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import {
  Bell,
  Calendar,
  CalendarDays,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Wallet,
  Car,
  Phone,
  Star,
  Heart,
} from 'lucide-react-native';
import { ProfileRatingSummary } from '@/components/profile/profile-rating-summary';
import { ProfileMenuRow, ProfileMenuSection } from '@/components/profile/profile-menu';
import { useProfile } from '@/hooks/use-profile';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { colors } from '@/theme/colors';

export default function ProfileScreen() {
  const router = useRouter();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const { user, fullName, phone, avatarUrl, initials, handleSignOut } = useProfile();
  const { sendTestNotification, isSendingTest } = usePushNotifications({ listen: false });
  const isDriverApproved = useIsDriverApproved();
  const visible = useScreenVisible();
  const ratings = useQuery<MeQueryResult>(ME_QUERY, {
    skip: !visible || !user?.id,
    fetchPolicy: 'cache-and-network',
  });
  const ratingUser = ratings.data?.me?.id === user?.id ? ratings.data?.me : user;

  const isImageFailed = Boolean(avatarUrl && failedAvatarUrl === avatarUrl);

  const handleTestNotification = async () => {
    if (isSendingTest) return;

    Alert.alert(
      'Thử nghiệm thông báo FCM 🔔',
      'Bạn có muốn gửi ngay một thông báo đẩy thử nghiệm tới thiết bị này không?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Bắn ngay 🚀',
          onPress: async () => {
            const res = await sendTestNotification(
              'RouteShare: Kiểm tra thông báo',
              'Đây là thông báo kiểm tra kết nối, không phải cập nhật chuyến đi.',
            );
            if (res.success) {
              Alert.alert(
                'Thành công! 🚀',
                'Thông báo FCM đã được bắn thành công. Vui lòng kéo thanh thông báo từ đỉnh màn hình xuống để xem!',
              );
            } else {
              Alert.alert(
                'Lỗi gửi thông báo',
                'Không thể gửi thông báo. Hãy kiểm tra kết nối mạng và đảm bảo đã đăng nhập.',
              );
            }
          },
        },
      ],
    );
  };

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
          className="bg-white rounded-2xl p-4 border border-gray-100 flex-row items-center"
        >
          {avatarUrl && !isImageFailed ? (
            <Image
              key={avatarUrl}
              source={{ uri: avatarUrl }}
              onError={() => setFailedAvatarUrl(avatarUrl)}
              className="w-16 h-16 rounded-full bg-gray-100"
            />
          ) : (
            <View className="w-16 h-16 rounded-full bg-brand-50 items-center justify-center">
              <Text className="text-brand-900 text-xl font-bold">{initials}</Text>
            </View>
          )}
          <View className="ml-3.5 flex-1">
            <Text className="text-xl font-bold text-ink" numberOfLines={1}>
              {fullName}
            </Text>
            <Text className="text-sm text-muted mt-0.5">{phone}</Text>
            <ProfileRatingSummary user={ratingUser} showDriver={isDriverApproved} />
          </View>
          <ChevronRight size={18} color={colors.textSubtle} />
        </TouchableOpacity>

        {/* ── Activity ── */}
        <ProfileMenuSection title="Hoạt động">
          <ProfileMenuRow
            Icon={Calendar}
            label="Lịch sử chuyến đi"
            onPress={() => router.push('/trip-history')}
          />
          <ProfileMenuRow
            Icon={CalendarDays}
            label="Chuyến định kỳ"
            onPress={() => router.push('/recurring-trips')}
          />
          <ProfileMenuRow
            Icon={Star}
            label="Đánh giá của tôi"
            onPress={() => router.push('/my-reviews')}
          />
          <ProfileMenuRow
            Icon={Wallet}
            label="Ví"
            onPress={() => router.push('/wallet-detail')}
            last
          />
        </ProfileMenuSection>

        {/* ── Driver ── */}
        <ProfileMenuSection title="Tài xế">
          <ProfileMenuRow
            Icon={ShieldCheck}
            label={isDriverApproved ? 'Hồ sơ tài xế' : 'Trở thành tài xế'}
            hint={
              isDriverApproved
                ? 'Giấy tờ và trạng thái duyệt'
                : 'Chia sẻ ghế trống, san sẻ chi phí xăng xe'
            }
            onPress={() => router.push('/driver-onboarding')}
          />
          {isDriverApproved && (
            <ProfileMenuRow
              Icon={Heart}
              label="Khách quen"
              onPress={() => router.push('/repeat-passengers')}
            />
          )}
          <ProfileMenuRow
            Icon={Car}
            label="Phương tiện của tôi"
            onPress={() => router.push('/driver-onboarding')}
            last
          />
        </ProfileMenuSection>

        {/* ── Safety ── */}
        <ProfileMenuSection title="An toàn">
          <ProfileMenuRow
            Icon={Phone}
            label="Liên hệ khẩn cấp"
            hint="Người được gọi khi bạn bấm SOS"
            tone="danger"
            onPress={() => router.push('/emergency-contacts')}
          />
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleTestNotification}
            disabled={isSendingTest}
            className="flex-row items-center px-4 min-h-14 py-3 active:bg-canvas"
          >
            <Bell size={20} color="#1F5C45" />
            <View className="flex-1 ml-3">
              <Text className="text-sm font-semibold text-ink">Thử nghiệm thông báo FCM</Text>
              <Text className="text-xs text-muted mt-0.5">
                {isSendingTest
                  ? 'Đang gửi thông báo...'
                  : 'Bắn thông báo thử nghiệm về máy ảo/thiết bị này'}
              </Text>
            </View>
            {isSendingTest ? (
              <ActivityIndicator size="small" color="#1F5C45" />
            ) : (
              <View className="bg-brand-50 px-2.5 py-1 rounded-full border border-brand-200/50">
                <Text className="text-brand-700 text-xs font-bold">Bắn test 🚀</Text>
              </View>
            )}
          </TouchableOpacity>
        </ProfileMenuSection>

        <TouchableOpacity
          onPress={handleSignOut}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Đăng xuất"
          className="mt-6 min-h-12 flex-row items-center justify-center rounded-2xl active:bg-red-50"
        >
          <LogOut size={18} color="#dc2626" />
          <Text className="text-red-600 font-bold text-sm ml-2">Đăng xuất</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
