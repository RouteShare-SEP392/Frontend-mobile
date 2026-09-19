import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth.context';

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
  const { user, signOut } = useAuth();
  const router = useRouter();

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
    loading: false,
    refetch: async () => {},
    handleSignOut,
  };
}
