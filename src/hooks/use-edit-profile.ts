import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useNavigation, useRouter } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useMutation } from '@apollo/client/react';
import { useAuth } from '@/context/auth.context';
import { useAzureUpload } from '@/hooks/use-azure-upload';
import { toStorageSubmitKey } from '@/utils/storage-key';
import { UPDATE_PROFILE, UpdateProfileInput } from '@/graphql/mutations/user.mutations';
import { ME_QUERY } from '@/graphql/queries/user.queries';
import { getDateOfBirthError, getFullNameError, updateProfileError } from '@/lib/profile-form';

type Gender = 'MALE' | 'FEMALE' | 'OTHER';
type ProfileFormErrors = { fullName?: string; dateOfBirth?: string };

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
  const navigation = useNavigation();
  const { user, updateUserData } = useAuth();
  const { isUploading, uploadProgress, selectAndUpload } = useAzureUpload();

  const [saved] = useState(() => ({
    fullName: user?.fullName || '',
    avatarUrl: user?.avatarUrl || null,
    bio: user?.bio || '',
    gender: (user?.gender as Gender) || undefined,
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
  }));
  const [fullName, setFullNameValue] = useState(saved.fullName);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(saved.avatarUrl);
  const [bio, setBio] = useState(saved.bio);
  const [gender, setGender] = useState<Gender | undefined>(saved.gender);
  const [dateOfBirth, setDateOfBirthValue] = useState<string>(saved.dateOfBirth);
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [hasSaved, setHasSaved] = useState(false);

  const setFullName = (value: string) => {
    setFullNameValue(value);
    setErrors((current) => ({ ...current, fullName: undefined }));
  };
  const setDateOfBirth = (value: string) => {
    setDateOfBirthValue(value);
    setErrors((current) => ({ ...current, dateOfBirth: undefined }));
  };
  const toggleGender = (value: Gender) =>
    setGender((current) => (current === value ? undefined : value));

  // Only edited fields are sent, so a value not loaded yet can never overwrite the saved one.
  const changes: UpdateProfileInput = {};
  if (fullName.trim() !== saved.fullName.trim()) changes.fullName = fullName.trim();
  if (avatarUrl !== saved.avatarUrl) changes.avatarUrl = toStorageSubmitKey(avatarUrl);
  if (bio.trim() !== saved.bio.trim()) changes.bio = bio.trim();
  if (gender !== saved.gender) changes.gender = gender ?? null;
  if (dateOfBirth !== saved.dateOfBirth) changes.dateOfBirth = dateOfBirth || null;
  const isDirty = Object.keys(changes).length > 0;

  usePreventRemove(isDirty && !hasSaved, ({ data }) => {
    Alert.alert('Bỏ thay đổi?', 'Những thay đổi chưa lưu sẽ bị mất.', [
      { text: 'Ở lại', style: 'cancel' },
      {
        text: 'Bỏ thay đổi',
        style: 'destructive',
        onPress: () => navigation.dispatch(data.action),
      },
    ]);
  });

  // Leave only after the exit guard above has been released by the re-render.
  useEffect(() => {
    if (hasSaved) router.back();
  }, [hasSaved, router]);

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
    if (!isDirty) return false;

    const nextErrors: ProfileFormErrors = {
      fullName: getFullNameError(fullName, saved.fullName),
      dateOfBirth: getDateOfBirthError(dateOfBirth),
    };
    setErrors(nextErrors);
    if (nextErrors.fullName || nextErrors.dateOfBirth) return false;

    try {
      const { data } = await updateProfileMutation({
        variables: { input: changes },
      });

      if (data?.updateProfile) {
        updateUserData(data.updateProfile);
        Alert.alert('Thành công', 'Thông tin cá nhân đã được cập nhật.');
        setHasSaved(true);
        return true;
      }
      return false;
    } catch (err) {
      Alert.alert('Lỗi cập nhật', updateProfileError(err));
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
    toggleGender,
    dateOfBirth,
    setDateOfBirth,
    errors,
    isDirty,
    isUploading,
    uploadProgress,
    isSubmitting,
    handlePickAvatar,
    handleSave,
    goBack: () => router.back(),
  };
}
