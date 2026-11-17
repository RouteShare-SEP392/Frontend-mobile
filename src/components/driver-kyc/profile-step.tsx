import React from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import type { DriverProfileData } from '@/graphql/queries/driver.queries';
import { useDriverProfileForm } from '@/hooks/use-driver-profile-form';
import { ExperiencePicker } from './experience-picker';
import { StepFooter } from './step-footer';

interface Props {
  profile: DriverProfileData | null;
  onDone: () => void;
  /** Back to the previous screen (the registration checklist). */
  onBack?: () => void;
}

export function ProfileStep({ profile, onDone, onBack }: Props) {
  const form = useDriverProfileForm(profile);

  const handleNext = async () => {
    if (await form.submit()) onDone();
  };

  return (
    <>
      <ScrollView
        className="flex-1 px-5 pt-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-surface rounded-2xl p-4 border border-border">
          <ExperiencePicker
            label="Số năm kinh nghiệm lái xe *"
            value={form.experience}
            onChange={form.setExperience}
          />
          <View className="mb-4" />

          <Text className="text-xs font-bold text-ink mb-1.5">Giới thiệu ngắn (tuỳ chọn)</Text>
          <TextInput
            value={form.bio}
            onChangeText={form.setBio}
            placeholder="VD: Đi làm Thủ Đức → Quận 1 mỗi sáng, không hút thuốc."
            multiline
            maxLength={300}
            textAlignVertical="top"
            className="bg-canvas border border-border rounded-xl px-4 py-3 text-sm text-ink h-20"
          />
        </View>
      </ScrollView>
      <StepFooter
        primaryLabel={profile ? 'Lưu' : 'Tiếp tục'}
        onPrimary={handleNext}
        loading={form.submitting}
        secondaryLabel={onBack ? 'Quay lại' : undefined}
        onSecondary={onBack}
      />
    </>
  );
}
