import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Car, FileText, IdCard, UserRound } from '@/components/ui/solid-icons';
import { Icon as UiIcon } from '@/components/ui/icon';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { StepFooter } from './step-footer';

const STEPS = [
  { Icon: UserRound, title: 'Thông tin tài xế' },
  { Icon: IdCard, title: 'Căn cước công dân' },
  { Icon: FileText, title: 'Giấy phép lái xe' },
  { Icon: Car, title: 'Phương tiện & Cà-vẹt' },
];

export function OnboardingIntro({ onStart }: { onStart: () => void }) {
  return (
    <>
      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center mb-2">
          <View className="mr-3">
            <RouteShareLogo size={44} />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-bold text-ink">Trở thành tài xế</Text>
            <Text className="text-xs text-muted mt-0.5">
              Hoàn tất 4 mục dưới đây để đăng chuyến đi.
            </Text>
          </View>
        </View>

        <View className="bg-surface rounded-2xl border border-border mt-5 overflow-hidden">
          {STEPS.map(({ Icon, title }, i) => (
            <View
              key={title}
              className={`flex-row items-center px-4 py-3.5 ${
                i < STEPS.length - 1 ? 'border-b border-border' : ''
              }`}
            >
              <View className="w-9 h-9 rounded-xl bg-primary-soft items-center justify-center mr-3">
                <UiIcon icon={Icon} size="md" tone="primary" />
              </View>
              <Text className="text-sm font-semibold text-ink flex-1">{title}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <StepFooter primaryLabel="Bắt đầu đăng ký" onPrimary={onStart} />
    </>
  );
}
