import React from 'react';
import { Text, View } from 'react-native';
import type { OnboardingStep } from '@/lib/driver-kyc';

type WizardStep = Exclude<OnboardingStep, 'intro' | 'done'>;

/** One title + "what you need" line per wizard step, shared by the intro list and each step. */
export const STEP_INFO: Record<WizardStep, { title: string; need: string }> = {
  profile: {
    title: 'Thông tin tài xế',
    need: 'Số năm kinh nghiệm lái xe và vài dòng giới thiệu.',
  },
  identity: {
    title: 'Căn cước công dân',
    need: 'Số CCCD 12 chữ số, ảnh mặt trước và mặt sau.',
  },
  license: {
    title: 'Giấy phép lái xe',
    need: 'Hạng bằng, số GPLX, ảnh mặt trước và mặt sau.',
  },
  vehicle: {
    title: 'Phương tiện & Cà-vẹt',
    need: 'Thông tin xe và ảnh giấy đăng ký xe (cà-vẹt).',
  },
};

/** Large step title with the line that says what this step asks for. */
export function StepHeading({ step }: { step: WizardStep }) {
  const info = STEP_INFO[step];
  return (
    <View className="mb-5">
      <Text className="text-2xl font-bold text-ink">{info.title}</Text>
      <Text className="text-sm text-muted mt-1 leading-5">{info.need}</Text>
    </View>
  );
}

/** Label above a full-width field (labels keep their existing "*" for required fields). */
export function FieldLabel({ children }: { children: string }) {
  return <Text className="text-sm font-semibold text-ink mb-2">{children}</Text>;
}

/** Full-width input box shared by every onboarding form. */
export const FIELD_INPUT_CLASS =
  'bg-surface border border-border rounded-xl px-4 py-3.5 text-[15px] text-ink';
