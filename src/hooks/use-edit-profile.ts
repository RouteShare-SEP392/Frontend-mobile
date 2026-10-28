import { useState, useMemo } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { useAzureUpload } from '@/hooks/use-azure-upload';
import { toStorageSubmitKey } from '@/utils/storage-key';
import { UPDATE_PROFILE, UpdateProfileInput } from '@/graphql/mutations/user.mutations';
import { ME_QUERY } from '@/graphql/queries/user.queries';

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

export function useEditProfile() {
  const router = useRouter();
  const { user, updateUserData } = useAuth();
  const { isUploading, uploadProgress, selectAndUpload } = useAzureUpload();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl || null);
  const [bio, setBio] = useState(user?.bio || '');
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | 'OTHER' | undefined>(
    (user?.gender as 'MALE' | 'FEMALE' | 'OTHER') || undefined,
  );
  const [dateOfBirth, setDateOfBirth] = useState<string>(
    user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
  );

  const initials = useMemo(
    () => getInitials(fullName || user?.fullName || 'User'),
    [fullName, user?.fullName],
  );

  const [updateProfileMutation, { loading: isSubmitting }] = useMutation<
    { updateProfile: any },
    { input: UpdateProfileInput }
  >(UPDATE_PROFILE, {
    refetchQueries: [{ query: ME_QUERY }],
  });

  // Pick & upload avatar via Azure SAS URL
  const handlePickAvatar = async () => {
    try {
      const result = await selectAndUpload('AVATAR', 'Chọn ảnh đại diện');
      if (result?.fileUrl) {
        setAvatarUrl(result.fileUrl);
      }
    } catch {
      // Error handled by useAzureUpload
    }
  };

  // Submit profile updates
  const handleSave = async (): Promise<boolean> => {
    const trimmedName = fullName.trim();
    if (!trimmedName || trimmedName.length < 2) {
      Alert.alert('Họ tên không hợp lệ', 'Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự).');
      return false;
    }

    try {
      const input: UpdateProfileInput = {
        fullName: trimmedName,
        avatarUrl: toStorageSubmitKey(avatarUrl),
        bio: bio.trim(),
        gender: gender || undefined,
        dateOfBirth: dateOfBirth.trim() || null,
      };

      const { data } = await updateProfileMutation({
        variables: { input },
      });

      if (data?.updateProfile) {
        updateUserData(data.updateProfile);
        Alert.alert('Thành công', 'Thông tin cá nhân đã được cập nhật.');
        router.back();
        return true;
      }
      return false;
    } catch (err: any) {
      Alert.alert('Lỗi cập nhật', err.message || 'Không thể cập nhật thông tin cá nhân.');
      return false;
    }
  };

  return {
    fullName,
    setFullName,
    avatarUrl,
    setAvatarUrl,
    initials,
    bio,
    setBio,
    gender,
    setGender,
    dateOfBirth,
    setDateOfBirth,
    isUploading,
    uploadProgress,
    isSubmitting,
    handlePickAvatar,
    handleSave,
    goBack: () => router.back(),
  };
}
