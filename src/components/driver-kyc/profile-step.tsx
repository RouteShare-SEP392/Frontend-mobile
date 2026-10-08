import React from 'react';
import { View, Text, TextInput, ScrollView } from 'react-native';
import type { DriverProfileData } from '@/graphql/queries/driver.queries';
import { useDriverProfileForm } from '@/hooks/use-driver-profile-form';
import { StepFooter } from './step-footer';

interface Props {
  profile: DriverProfileData | null;
  onDone: () => void;
}

export function ProfileStep({ profile, onDone }: Props) {
  const form = useDriverProfileForm(profile);

  const handleNext = async () => {
    if (await form.submit()) onDone();
  };

  return (
    <>
      <ScrollView
        className="flex-1 px-5 pt-5"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-lg font-bold text-ink">Thông tin tài xế</Text>
        <Text className="text-xs text-muted mt-1 mb-5">
          Hành khách sẽ thấy thông tin này khi xem chuyến của bạn.
        </Text>

        <View className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
          <Text className="text-xs font-bold text-ink mb-1">Số năm kinh nghiệm lái xe *</Text>
          <TextInput
            value={form.experience}
            onChangeText={form.setExperience}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="VD: 3"
            className="bg-canvas border border-gray-200 rounded-xl px-4 py-3 text-sm text-ink mb-4"
          />

          <Text className="text-xs font-bold text-ink mb-1">Giới thiệu ngắn</Text>
          <TextInput
            value={form.bio}
            onChangeText={form.setBio}
            placeholder="VD: Đi làm Thủ Đức → Quận 1 mỗi sáng, lái xe cẩn thận, không hút thuốc."
            multiline
            maxLength={300}
            textAlignVertical="top"
            className="bg-canvas border border-gray-200 rounded-xl px-4 py-3 text-sm text-ink h-24"
          />
          <Text className="text-[11px] text-muted text-right mt-1">{form.bio.length}/300</Text>
        </View>
      </ScrollView>
      <StepFooter
        primaryLabel={profile ? 'Lưu & tiếp tục' : 'Tiếp tục'}
        onPrimary={handleNext}
        loading={form.submitting}
      />
    </>
  );
}
