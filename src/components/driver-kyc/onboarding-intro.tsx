import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Car, FileText, IdCard, UserRound } from 'lucide-react-native';
import { RouteShareLogo } from '@/components/icons/routeshare-logo';
import { StepFooter } from './step-footer';
import { colors } from '@/theme/colors';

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

        <View className="bg-white rounded-2xl border border-gray-100 mt-5 overflow-hidden">
          {STEPS.map(({ Icon, title }, i) => (
            <View
              key={title}
              className={`flex-row items-center px-4 py-3.5 ${
                i < STEPS.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <View className="w-9 h-9 rounded-xl bg-brand-50 items-center justify-center mr-3">
                <Icon size={18} color={colors.primary} />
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
