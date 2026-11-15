import { useMemo, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useLazyQuery, useQuery } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { ME_QUERY, MeQueryResult } from '@/graphql/queries/user.queries';
import { useScreenVisible } from '@/hooks/use-screen-visible';
import { usePushNotifications } from '@/hooks/usePushNotifications';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return 'RS';
}

export function useProfile() {
  const { user, signOut, updateUserData } = useAuth();
  const router = useRouter();
  const visible = useScreenVisible();
  usePushNotifications({ listen: false });
  const [isSendingTest, setIsSendingTest] = useState(false);
  const sendTestNotification = async (title: string, body: string) => {
    setIsSendingTest(true);
    try {
      await Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: null });
      return { success: true };
    } catch {
      return { success: false };
    } finally {
      setIsSendingTest(false);
    }
  };

  const [fetchMe, { loading }] = useLazyQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'network-only',
  });
  const ratings = useQuery<MeQueryResult>(ME_QUERY, {
    skip: !visible || !user?.id,
    fetchPolicy: 'cache-and-network',
  });
  const ratingUser = ratings.data?.me?.id === user?.id ? ratings.data?.me : user;

  const fullName = user?.fullName || 'Người dùng RouteShare';
  const email = user?.email || 'Chưa cập nhật email';
  const phone = user?.phone || 'Chưa cập nhật SĐT';
  const avatarUrl = user?.avatarUrl || null;
  const initials = useMemo(() => getInitials(fullName), [fullName]);

  const role = user?.role || 'USER';
  const roleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên';
  const statusLabel = user?.status === 'ACTIVE' ? 'Đang hoạt động' : 'Tạm dừng';

  const rating = user?.ratingAsDriver ?? user?.ratingAsPassenger ?? 0;
  const totalRides = (user?.totalRidesAsDriver || 0) + (user?.totalRidesAsPassenger || 0);

  const refetch = useMemo(
    () => async () => {
      try {
        const { data } = await fetchMe();
        if (data?.me) {
          updateUserData(data.me);
        }
      } catch (e: any) {
        if (e?.name === 'AbortError' || e?.message?.includes('aborted')) {
          // Yêu cầu bị hủy bình thường do chuyển màn hình/unmount hoặc DevTools reload
          return;
        }
        console.warn('Lỗi khi tải lại thông tin profile:', e);
      }
    },
    [fetchMe, updateUserData],
  );

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/sign-in');
  };

  const handleTestNotification = () => {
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

  return {
    user,
    dbUser: user,
    profile: user,
    ratingUser,
    fullName,
    email,
    phone,
    avatarUrl,
    initials,
    roleLabel,
    statusLabel,
    rating,
    totalRides,
    loading,
    isSendingTest,
    refetch,
    handleSignOut,
    handleTestNotification,
  };
}
