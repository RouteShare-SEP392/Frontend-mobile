import React from 'react';
import { View, Text } from 'react-native';
import { WIZARD_STEPS, type OnboardingStep } from '@/lib/driver-kyc';

const STEP_LABEL: Partial<Record<OnboardingStep, string>> = {
  profile: 'Thông tin',
  identity: 'CCCD',
  license: 'GPLX',
  vehicle: 'Phương tiện',
};

/** "Bước 2/4 · CCCD" + a 4-segment progress bar. */
export function OnboardingStepper({ step }: { step: OnboardingStep }) {
  const index = WIZARD_STEPS.indexOf(step);
  if (index < 0) return null;

  return (
    <View className="px-5 pt-3 pb-4 bg-surface border-b border-border">
      <Text className="text-xs font-semibold text-muted mb-2">
        Bước {index + 1}/{WIZARD_STEPS.length} · {STEP_LABEL[step]}
      </Text>
      <View className="flex-row">
        {WIZARD_STEPS.map((s, i) => (
          <View
            key={s}
            className={`flex-1 h-1.5 rounded-full ${i < WIZARD_STEPS.length - 1 ? 'mr-1.5' : ''} ${
              i <= index ? 'bg-primary' : 'bg-border-strong'
            }`}
          />
        ))}
      </View>
    </View>
  );
}
