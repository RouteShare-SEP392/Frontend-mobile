import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useLazyQuery } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { ME_QUERY, MeQueryResult } from '@/graphql/queries/user.queries';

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

  const [fetchMe, { loading }] = useLazyQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'network-only',
  });

  const fullName = user?.fullName || 'Người dùng RouteShare';
  const email = user?.email || 'Chưa cập nhật email';
  const phone = user?.phone || 'Chưa cập nhật SĐT';
  const avatarUrl = user?.avatarUrl || null;
  const initials = useMemo(() => getInitials(fullName), [fullName]);

  const role = user?.role || 'USER';
  const roleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Thành viên';
  const statusLabel = user?.status === 'ACTIVE' ? 'Đang hoạt động' : 'Tạm dừng';

  const rating = user?.ratingAsDriver || user?.ratingAsPassenger || 5.0;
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

  return {
    user,
    dbUser: user,
    profile: user,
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
    refetch,
    handleSignOut,
  };
}
