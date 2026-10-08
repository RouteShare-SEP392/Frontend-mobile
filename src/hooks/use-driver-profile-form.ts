import { useState } from 'react';
import { Alert } from 'react-native';
import { useMutation } from '@apollo/client/react';
import { REGISTER_DRIVER_PROFILE } from '@/graphql/mutations/driver.mutations';
import type { DriverProfileData } from '@/graphql/queries/driver.queries';
import { DRIVER_KYC_REFETCH_QUERIES } from '@/hooks/use-driver-kyc';

/** Step ①: experience + bio. `registerDriverProfile` upserts, so it also edits. */
export function useDriverProfileForm(profile: DriverProfileData | null) {
  const [experience, setExperience] = useState(profile ? String(profile.experienceYears) : '');
  const [bio, setBio] = useState(profile?.bio ?? '');

  const [registerDriverProfile, { loading: submitting }] = useMutation(REGISTER_DRIVER_PROFILE, {
    refetchQueries: DRIVER_KYC_REFETCH_QUERIES,
    awaitRefetchQueries: true,
  });

  /** Resolves true when the profile was saved. */
  const submit = async (): Promise<boolean> => {
    const years = Number(experience.trim());
    if (!experience.trim() || !Number.isInteger(years) || years < 0 || years > 60) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập số năm kinh nghiệm lái xe hợp lệ (0 - 60).');
      return false;
    }

    try {
      await registerDriverProfile({
        variables: { input: { experienceYears: years, bio: bio.trim() || undefined } },
      });
      return true;
    } catch (err: any) {
      Alert.alert('Không thể lưu hồ sơ', err.message || 'Vui lòng thử lại sau.');
      return false;
    }
  };

  return { experience, setExperience, bio, setBio, submitting, submit };
}
