import { useMemo } from 'react';
import { useQuery } from '@apollo/client/react';
import { useUser, useClerk } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { ME_QUERY, type MeQueryResult } from '@/graphql/queries/user.queries';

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
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();

  const { data, loading, error, refetch } = useQuery<MeQueryResult>(ME_QUERY, {
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });

  const dbUser = data?.me;
  const profile = dbUser?.profile;

  const fullName = useMemo(() => {
    return (
      profile?.fullName ||
      clerkUser?.fullName ||
      clerkUser?.firstName ||
      clerkUser?.emailAddresses?.[0]?.emailAddress?.split('@')[0] ||
      'Người dùng RouteShare'
    );
  }, [profile?.fullName, clerkUser]);

  const email = useMemo(() => {
    return dbUser?.email || clerkUser?.emailAddresses?.[0]?.emailAddress || 'Chưa cập nhật email';
  }, [dbUser?.email, clerkUser]);

  const phone = useMemo(() => {
    return dbUser?.phoneNumber || clerkUser?.phoneNumbers?.[0]?.phoneNumber || 'Chưa cập nhật SĐT';
  }, [dbUser, clerkUser]);

  const avatarUrl = useMemo(() => {
    if (profile?.avatarUrl) return profile.avatarUrl;
    if (clerkUser?.hasImage && clerkUser?.imageUrl) return clerkUser.imageUrl;
    return null;
  }, [profile, clerkUser]);

  const initials = useMemo(() => getInitials(fullName), [fullName]);

  const role = dbUser?.role || 'PASSENGER';
  const roleLabel =
    role === 'DRIVER' ? 'Tài xế' : role === 'ADMIN' ? 'Quản trị viên' : 'Hành khách';

  const status = dbUser?.status || 'ACTIVE';
  const statusLabel =
    status === 'ACTIVE'
      ? 'Đang hoạt động'
      : status === 'PENDING_VERIFICATION'
        ? 'Chờ xác thực'
        : 'Bị tạm khóa';

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/(auth)/sign-in');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  return {
    dbUser,
    profile,
    fullName,
    email,
    phone,
    avatarUrl,
    initials,
    role,
    roleLabel,
    status,
    statusLabel,
    loading,
    error,
    refetch,
    handleSignOut,
  };
}
