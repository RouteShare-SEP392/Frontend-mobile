import React from 'react';
import { View, TextInput, ScrollView } from 'react-native';
import type { DriverProfileData } from '@/graphql/queries/driver.queries';
import { useDriverProfileForm } from '@/hooks/use-driver-profile-form';
import { FIELD_INPUT_CLASS, FieldLabel, StepHeading } from './step-heading';
import { StepFooter } from './step-footer';

interface Props {
  profile: DriverProfileData | null;
  onDone: () => void;
  /** Inside the wizard the action continues to the next step instead of only saving. */
  inWizard?: boolean;
}

export function ProfileStep({ profile, onDone, inWizard = false }: Props) {
  const form = useDriverProfileForm(profile);

  const handleNext = async () => {
    if (await form.submit()) onDone();
  };

  return (
    <>
      <ScrollView
        className="flex-1 px-5 pt-5"
        contentContainerStyle={{ paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <StepHeading step="profile" />
        <View>
          <FieldLabel>Số năm kinh nghiệm lái xe *</FieldLabel>
          <TextInput
            value={form.experience}
            onChangeText={form.setExperience}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="VD: 3"
            className={`${FIELD_INPUT_CLASS} mb-5`}
          />

          <FieldLabel>Giới thiệu ngắn (tuỳ chọn)</FieldLabel>
          <TextInput
            value={form.bio}
            onChangeText={form.setBio}
            placeholder="VD: Đi làm Thủ Đức → Quận 1 mỗi sáng, không hút thuốc."
            multiline
            maxLength={300}
            textAlignVertical="top"
            className={`${FIELD_INPUT_CLASS} h-28`}
          />
        </View>
      </ScrollView>
      <StepFooter
        primaryLabel={profile && !inWizard ? 'Lưu' : 'Tiếp tục'}
        onPrimary={handleNext}
        loading={form.submitting}
      />
    </>
  );
}
