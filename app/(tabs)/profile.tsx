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
  Receipt,
  Heart,
  Calendar,
  ShieldCheck,
  LogOut,
  ChevronRight,
  Wallet,
  Car,
  Phone,
  Star,
} from 'lucide-react-native';
import { ProfileRatingSummary } from '@/components/profile/profile-rating-summary';
import { useProfile } from '@/hooks/use-profile';
import { useIsDriverApproved } from '@/hooks/use-is-driver-approved';
import { usePushNotifications } from '@/hooks/usePushNotifications';

export default function ProfileScreen() {
  const router = useRouter();
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const { user, fullName, phone, avatarUrl, initials, roleLabel, handleSignOut } = useProfile();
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
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView className="flex-1 px-4 pt-4 pb-8" showsVerticalScrollIndicator={false}>
        {/* ── 1. Hero Card ── */}
        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
          {/* Top User Info (Click to view detailed me profile) */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/profile-detail')}
            className="flex-row items-center"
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
              <View className="flex-row items-center flex-wrap">
                <Text className="text-xl font-bold text-ink mr-2">{fullName}</Text>
                <View className="bg-brand-50 px-2.5 py-0.5 rounded-full">
                  <Text className="text-brand-700 text-xs font-semibold">{roleLabel}</Text>
                </View>
              </View>

              <Text className="text-sm text-muted mt-0.5">{phone}</Text>

              <ProfileRatingSummary user={ratingUser} showDriver={isDriverApproved} />
            </View>

            <ChevronRight size={18} color="#9ca3af" />
          </TouchableOpacity>

          {/* Divider */}
          <View className="h-[1px] bg-gray-100 my-4" />

          {/* Wallet summary row */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Wallet size={18} color="#1F5C45" />
              <Text className="text-xs text-muted ml-2">Số dư ví: </Text>
              <Text className="text-sm font-bold text-ink">450.000 đ</Text>
            </View>

            <TouchableOpacity
              onPress={() => router.push('/wallet-detail')}
              className="flex-row items-center"
              activeOpacity={0.7}
            >
              <Text className="text-xs font-semibold text-brand-700 mr-0.5">Chi tiết ví</Text>
              <ChevronRight size={14} color="#1F5C45" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── 2. Menu Card ── */}
        <View className="bg-white rounded-3xl mt-4 border border-gray-100 overflow-hidden shadow-sm">
          {/* Thông báo (FCM) */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleTestNotification}
            disabled={isSendingTest}
            className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
          >
            <View className="w-8 items-center mr-2">
              <Bell size={20} color="#1F5C45" />
            </View>
            <View className="flex-1">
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

          {/* Lịch sử chi phí */}
          <TouchableOpacity
            activeOpacity={0.7}
            className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
          >
            <View className="w-8 items-center mr-2">
              <Receipt size={20} color="#1A1F1C" />
            </View>
            <Text className="text-sm font-semibold text-ink flex-1">Lịch sử chi phí</Text>
            <ChevronRight size={18} color="#9ca3af" />
          </TouchableOpacity>

          {/* Danh sách yêu thích */}
          <TouchableOpacity
            activeOpacity={0.7}
            className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
          >
            <View className="w-8 items-center mr-2">
              <Heart size={20} color="#ef4444" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-ink">Danh sách yêu thích</Text>
              <Text className="text-xs text-muted mt-0.5">Lưu bạn đồng hành quen thuộc</Text>
            </View>
            <ChevronRight size={18} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/trip-history')}
            accessibilityRole="button"
            accessibilityLabel="Lịch sử chuyến đi"
            className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
          >
            <View className="w-8 items-center mr-2">
              <Calendar size={20} color="#5B6660" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-ink">Lịch sử chuyến đi</Text>
              <Text className="text-xs text-muted mt-0.5">Các chuyến bạn đã đăng và đã đặt</Text>
            </View>
            <ChevronRight size={18} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/my-reviews')}
            accessibilityRole="button"
            accessibilityLabel="Đánh giá của tôi"
            className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
          >
            <View className="w-8 items-center mr-2">
              <Star size={20} color="#f59e0b" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-ink">Đánh giá của tôi</Text>
              <Text className="text-xs text-muted mt-0.5">Xem sao và nhận xét đã gửi</Text>
            </View>
            <ChevronRight size={18} color="#9ca3af" />
          </TouchableOpacity>

          {/* Lịch trình cố định */}
          <TouchableOpacity
            activeOpacity={0.7}
            className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
          >
            <View className="w-8 items-center mr-2">
              <Calendar size={20} color="#1A1F1C" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-ink">Lịch trình cố định</Text>
              <Text className="text-xs text-muted mt-0.5">Nhu cầu đi học/đi làm cố định</Text>
            </View>
            <ChevronRight size={18} color="#9ca3af" />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/emergency-contacts')}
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
            <View className="w-8 items-center mr-2">
              <ShieldCheck size={20} color="#1F5C45" />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-ink">
                {isDriverApproved ? 'Hồ sơ tài xế' : 'Trở thành tài xế'}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {isDriverApproved
                  ? 'Giấy tờ, phương tiện & trạng thái duyệt'
                  : 'Chia sẻ ghế trống, san sẻ chi phí xăng xe'}
              </Text>
            </View>
            <ChevronRight size={18} color="#9ca3af" />
          </TouchableOpacity>

          {isDriverApproved && (
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push('/repeat-passengers')}
              className="flex-row items-center p-4 border-b border-gray-100 active:bg-canvas"
            >
              <View className="w-8 items-center mr-2">
                <Heart size={20} color="#1F5C45" />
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

        {/* ── 3. Sign Out Button ── */}
        <TouchableOpacity
          onPress={handleSignOut}
          activeOpacity={0.7}
          className="bg-white rounded-2xl mt-4 py-3.5 flex-row items-center justify-center border border-gray-100 shadow-sm active:bg-canvas mb-8"
        >
          <LogOut size={18} color="#dc2626" />
          <Text className="text-red-600 font-bold text-sm ml-2">Đăng xuất</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
