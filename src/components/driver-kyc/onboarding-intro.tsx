import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { WIZARD_STEPS } from '@/lib/driver-kyc';
import { STEP_INFO } from './step-heading';
import { StepFooter } from './step-footer';

/** Numbered list of the four steps, each saying what the driver needs to have ready. */
export function OnboardingIntro({ onStart }: { onStart: () => void }) {
  const steps = WIZARD_STEPS.filter(
    (s): s is keyof typeof STEP_INFO => s !== 'intro' && s !== 'done',
  );
  return (
    <>
      <ScrollView
        className="flex-1 px-5 pt-6"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-2xl font-bold text-ink">Trở thành tài xế</Text>
        <Text className="text-sm text-muted mt-1 leading-5">
          Hoàn tất 4 mục dưới đây để đăng chuyến đi.
        </Text>

        <View className="mt-6">
          {steps.map((step, i) => (
            <View key={step} className="flex-row">
              <View className="items-center mr-4">
                <View className="w-8 h-8 rounded-full bg-primary-soft items-center justify-center">
                  <Text className="text-sm font-bold text-primary">{i + 1}</Text>
                </View>
                {i < steps.length - 1 && <View className="w-0.5 flex-1 bg-border my-1" />}
              </View>
              <View className={`flex-1 pt-1 ${i < steps.length - 1 ? 'pb-6' : ''}`}>
                <Text className="text-base font-semibold text-ink">{STEP_INFO[step].title}</Text>
                <Text className="text-sm text-muted mt-1 leading-5">{STEP_INFO[step].need}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <StepFooter primaryLabel="Bắt đầu đăng ký" onPrimary={onStart} />
    </>
  );
}
